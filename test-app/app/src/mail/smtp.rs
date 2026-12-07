// Delivers mail to a plain SMTP server, such as the mail catcher of a local or CI stack. The framework's
// own mailers are hosted providers; this transport keeps test mail on the machine (no TLS, no login).
use laravel::mail::{Email, SentMessage, Transport};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::TcpStream;

pub struct SmtpConfig {
    pub host: String,
    pub port: u16,
}

pub struct SmtpTransport {
    pub addr: String,
}

async fn expect(reader: &mut BufReader<TcpStream>, code: &str) -> laravel::Result<()> {
    loop {
        let mut line = String::new();
        reader.read_line(&mut line).await?;
        if !line.starts_with(code) {
            return Err(laravel::Error::msg(format!("SMTP: expected {code}, got {}", line.trim_end())));
        }
        // "250-..." continues, "250 ..." ends the answer.
        if line.as_bytes().get(3) != Some(&b'-') {
            return Ok(());
        }
    }
}

async fn send_line(reader: &mut BufReader<TcpStream>, line: &str, code: &str) -> laravel::Result<()> {
    reader.get_mut().write_all(format!("{line}\r\n").as_bytes()).await?;
    expect(reader, code).await
}

impl Transport for SmtpTransport {
    async fn send(&self, email: &Email) -> laravel::Result<SentMessage> {
        let mut reader = BufReader::new(TcpStream::connect(&self.addr).await?);
        expect(&mut reader, "220").await?;
        send_line(&mut reader, "EHLO localhost", "250").await?;
        send_line(&mut reader, &format!("MAIL FROM:<{}>", email.from().email()), "250").await?;
        let recipients: Vec<String> = email.to().iter().map(|address| address.email().to_string()).collect();
        for recipient in &recipients {
            send_line(&mut reader, &format!("RCPT TO:<{recipient}>"), "250").await?;
        }
        send_line(&mut reader, "DATA", "354").await?;

        let boundary = "webship-boundary";
        let to: Vec<String> = email.to().iter().map(ToString::to_string).collect();
        let mut message = format!(
            "From: {}\r\nTo: {}\r\nSubject: {}\r\nMIME-Version: 1.0\r\nContent-Type: multipart/alternative; boundary=\"{boundary}\"\r\n\r\n",
            email.from(),
            to.join(", "),
            email.subject(),
        );
        for (kind, body) in [("text/plain", email.text()), ("text/html", email.html())] {
            message.push_str(&format!("--{boundary}\r\nContent-Type: {kind}; charset=utf-8\r\n\r\n"));
            for line in body.unwrap_or_default().lines() {
                // A line that starts with a dot is sent with a second one (RFC 5321, 4.5.2).
                if line.starts_with('.') {
                    message.push('.');
                }
                message.push_str(line);
                message.push_str("\r\n");
            }
        }
        message.push_str(&format!("--{boundary}--\r\n."));
        send_line(&mut reader, &message, "250").await?;
        let _ = send_line(&mut reader, "QUIT", "221").await;

        Ok(SentMessage::new(format!("smtp-{}", laravel::now().timestamp().as_millisecond())))
    }
}
