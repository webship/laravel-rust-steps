use laravel::auth::{Authenticate, RedirectIfAuthenticated, RequireVerifiedEmail};
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{
    confirmation, dashboard, passwords, registrations, sessions, settings, verification, welcome,
};
use crate::http::middleware::require_password_confirmation;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
        route.get("/register", registrations::create);
        route.post("/register", registrations::store);
        route.get("/forgot-password", passwords::create);
        route.post("/forgot-password", passwords::store);
        route.get("/reset-password/{token}", passwords::edit);
        route.post("/reset-password", passwords::update);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);

        route.get("/email/verify", verification::notice);
        route
            .post("/email/verification-notification", verification::resend)
            .middleware(Throttle::per_minute(6).bucket("verification-resend"));
        route
            .get("/email/verify/{id}/{hash}", verification::verify)
            .middleware(Throttle::per_minute(6).bucket("verification-verify"));

        route.get("/user/confirm-password", confirmation::show);
        route.post("/user/confirm-password", confirmation::store);

        route.get("/settings", settings::index);
        route.get("/settings/profile", settings::edit_profile);
        route.patch("/settings/profile", settings::update_profile);
        route.delete("/settings/profile", settings::destroy_profile);

        route.middleware(RequireVerifiedEmail).group(|route| {
            route.get("/dashboard", dashboard::show);
            route.get("/settings/appearance", settings::edit_appearance);
            route
                .get("/settings/security", settings::edit_security)
                .middleware(require_password_confirmation);
            route
                .put("/settings/password", settings::update_password)
                .middleware(Throttle::per_minute(6).bucket("password-update"));
        });
    });

    // The one fixture route of the test app: a page that fails, for the 500 page and the debug page
    // checks. WEBSHIP_TEST_FIXTURES=false leaves it out.
    if std::env::var("WEBSHIP_TEST_FIXTURES").as_deref() != Ok("false") {
        route.get("/test-fixtures/server-error", server_error);
    }

    route.fallback(async || laravel::abort(404));
}

async fn server_error() -> &'static str {
    panic!("Webship test fixture: this page fails on purpose")
}
