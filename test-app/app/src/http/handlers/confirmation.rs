// Asks a signed-in user for their password again before a sensitive page, and remembers the answer
// in the session for three hours (the middleware is require_password_confirmation).
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::handlers::dashboard;
use crate::http::middleware::{CONFIRMED_AT, CONFIRM_INTENDED};

#[laravel::input]
#[validate(authenticated)]
pub struct Confirm {
    #[validate(required, current_password.message("The provided password was incorrect."))]
    password: Password,
}

pub async fn show() -> Page {
    inertia::render("auth/ConfirmPassword", props! {})
}

pub async fn store(session: Session, Valid(_form): Valid<Confirm>) -> laravel::Result<Redirect> {
    session.put(CONFIRMED_AT, laravel::now().timestamp().as_second());
    if let Some(url) = session.get::<String>(CONFIRM_INTENDED) {
        session.forget(CONFIRM_INTENDED);
        return Ok(Redirect::to(url));
    }

    Ok(redirect!(dashboard::show))
}
