use laravel::config::mail::MailerConfig;
use laravel::foundation::ApplicationBuilder;
use laravel::validation::PasswordRule;
use laravel::{Application, inertia, model};

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::mail::{SmtpConfig, SmtpTransport};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_config(|config, env| {
            // A plain SMTP mailer, for the mail catcher of a local or CI stack (MAIL_MAILER=smtp).
            config.set(SmtpConfig {
                host: env.get("MAIL_HOST").unwrap_or_else(|| "127.0.0.1".to_owned()),
                port: env.get("MAIL_PORT").and_then(|port: String| port.parse::<u16>().ok()).unwrap_or(1025),
            });
            config.mail.add_mailer("smtp", MailerConfig::custom("smtp"));
        })
        .with_services(|app| {
            // The password rules of production: at least 12 characters, both cases.
            app.instance(PasswordRule::min(12).mixed_case());
            app.mail().extend("smtp", async |app, _mailer| {
                let smtp = app.config().section::<SmtpConfig>();
                Ok(SmtpTransport { addr: format!("{}:{}", smtp.host, smtp.port) })
            });
        })
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            // Behind a proxy that ends TLS (the router of a container runtime), TRUSTED_PROXIES lists the
            // proxies whose X-Forwarded-* headers the app believes, "*" for whichever one calls it.
            if let Ok(proxies) = std::env::var("TRUSTED_PROXIES") {
                middleware.trust_proxies(proxies.split(',').map(str::to_owned).collect::<Vec<_>>());
            }
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
