use laravel::db::seeder;
use laravel::hash;
use laravel::model::{create, update};

use crate::models::User;

// The accounts a browser suite logs in as. A suite never creates or deletes accounts: this seeder
// writes them, and writes them back (name, password, verified or not) when it runs again.
//
// WEBSHIP_ACCOUNT_PASSWORD sets their password. WEBSHIP_ACCOUNTS replaces the list, as lines (or
// entries separated by ";") of name|email|verified or name|email|unverified.
#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let password = std::env::var("WEBSHIP_ACCOUNT_PASSWORD").unwrap_or_else(|_| "Member-Pass-2026!".to_owned());
    let mut accounts = vec![
        ("Mia Member".to_owned(), "member@example.com".to_owned(), true),
        ("Uma Unverified".to_owned(), "unverified@example.com".to_owned(), false),
    ];
    if let Ok(list) = std::env::var("WEBSHIP_ACCOUNTS") {
        accounts = list
            .split(['\n', ';'])
            .filter_map(|entry| {
                let parts: Vec<&str> = entry.trim().split('|').collect();
                (parts.len() == 3).then(|| (parts[0].to_owned(), parts[1].to_lowercase(), parts[2] != "unverified"))
            })
            .collect();
    }

    for (name, email, verified) in accounts {
        let verified_at = verified.then(laravel::now);
        match User::query().filter(User::email.eq(&email)).first().await? {
            Some(mut user) => {
                // A password the account already has keeps its hash, so seeding again ends no session.
                if hash::check(&password, &user.password).await? {
                    update!(user { name: &name, email_verified_at: verified_at }).await?;
                } else {
                    update!(user { name: &name, email_verified_at: verified_at, password: &password }).await?;
                }
            }
            None => {
                create!(User { name: &name, email: &email, email_verified_at: verified_at, password: &password }).await?;
            }
        }
    }

    Ok(())
}
