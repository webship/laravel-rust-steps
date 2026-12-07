mod handle_inertia_requests;

use laravel::http::{Next, middleware};
use laravel::prelude::*;

pub use handle_inertia_requests::HandleInertiaRequests;

use crate::http::handlers::confirmation;

#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}

/// Where a password confirmation is kept in the session, and the page asked for while it was missing.
pub const CONFIRMED_AT: &str = "auth.password_confirmed_at";
pub const CONFIRM_INTENDED: &str = "auth.password_confirm_intended";
const CONFIRMATION_LIFETIME: i64 = 3 * 60 * 60;

/// Lets a request through when the user confirmed their password in the last three hours, and
/// sends them to the confirmation page otherwise.
#[middleware]
pub async fn require_password_confirmation(request: Request, next: Next) -> laravel::Result<Response> {
    let session = request.session()?;
    let confirmed = session
        .get::<i64>(CONFIRMED_AT)
        .is_some_and(|at| laravel::now().timestamp().as_second() - at < CONFIRMATION_LIFETIME);
    if !confirmed {
        session.put(CONFIRM_INTENDED, request.url().to_string());
        return Ok(redirect!(confirmation::show).into_response());
    }

    Ok(next.run(request).await)
}
