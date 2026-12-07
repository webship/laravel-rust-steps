use laravel::auth::{Auth, EmailVerification, MustVerifyEmail};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde_json::json;

use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct Profile {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = user))]
    email: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct DeleteAccount {
    #[validate(required, current_password)]
    password: Password,
}

#[laravel::input]
#[validate(authenticated)]
pub struct NewPassword {
    #[validate(required, current_password)]
    current_password: Password,
    #[validate(required, confirmed, password)]
    password: Password,
}

pub async fn index() -> Redirect {
    redirect!(edit_profile)
}

pub async fn edit_profile(user: Authenticated<User>) -> Page {
    inertia::render("settings/Profile", props! { "mustVerifyEmail" => !user.has_verified_email() })
}

pub async fn update_profile(
    Authenticated(mut user): Authenticated<User>,
    verification: EmailVerification<User>,
    Valid(form): Valid<Profile>,
) -> laravel::Result<Redirect> {
    let changed_email = form.email != user.email;
    if changed_email {
        update!(user { name: &form.name, email: &form.email, email_verified_at: None::<Timestamp> }).await?;
        verification.send_link(&user).await?;
    } else {
        update!(user { name: &form.name }).await?;
    }
    inertia::flash("toast", json!({ "type": "success", "message": "Profile updated." }))?;

    Ok(Redirect::back())
}

pub async fn destroy_profile(
    auth: Auth<User>,
    Authenticated(user): Authenticated<User>,
    Valid(_form): Valid<DeleteAccount>,
) -> laravel::Result<Redirect> {
    auth.logout().await?;
    user.delete().await?;

    Ok(Redirect::to("/"))
}

pub async fn edit_security() -> Page {
    inertia::render("settings/Security", props! {})
}

pub async fn update_password(auth: Auth<User>, Valid(form): Valid<NewPassword>) -> laravel::Result<Redirect> {
    auth.update_password(&form.password).await?;
    inertia::flash("toast", json!({ "type": "success", "message": "Password updated." }))?;

    Ok(Redirect::back())
}

pub async fn edit_appearance() -> Page {
    inertia::render("settings/Appearance", props! {})
}
