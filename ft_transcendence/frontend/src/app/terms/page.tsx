export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <article className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm md:p-12">
        <h1 className="mb-3 text-3xl font-bold text-gray-900">
          Terms of Service
        </h1>

        <p className="mb-8 text-sm text-gray-500">
          FanZone · Last updated: November 2026
        </p>

        <div className="space-y-7 text-gray-700">
          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              1. Introduction
            </h2>
            <p>
              Welcome to FanZone, a platform created for football fans to
              connect, follow football-related information, participate in
              community discussions, and enjoy the game together. By creating
              an account or using FanZone, you agree to these Terms of Service.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              2. Your Account
            </h2>
            <p>
              You are responsible for providing accurate account information
              and keeping your login credentials secure. Do not impersonate
              another person or use another person's account without
              permission. You should notify the FanZone team if you believe
              your account has been accessed without authorization.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              3. Acceptable Use
            </h2>
            <p>
              You agree to use FanZone respectfully and lawfully. You must not
              harass other users, publish threats or hateful content, spam the
              platform, impersonate others, or attempt to disrupt or gain
              unauthorized access to the service.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              4. Community Content and Moderation
            </h2>
            <p>
              Users are responsible for the content they submit. FanZone may
              review reported content and take appropriate moderation action
              when content violates these terms or applicable rules. Moderation
              may include removing content or restricting access to features
              or accounts.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              5. Football Information
            </h2>
            <p>
              Football information, match details, and standings displayed on
              FanZone are provided for general informational and community
              purposes. Information may be delayed, incomplete, or subject to
              correction. FanZone does not guarantee that all displayed
              information is error-free or real-time.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              6. Privacy
            </h2>
            <p>
              Your use of FanZone is also subject to our{" "}
              <a href="/privacy" className="font-semibold text-blue-600 underline">
                Privacy Policy
              </a>
              , which explains how personal information is handled.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              7. Changes to the Service and Terms
            </h2>
            <p>
              FanZone may update its features or these terms as the platform
              develops. Updated terms will be published on this page with a
              revised update date. Continued use after an update means you
              accept the revised terms, where permitted by applicable law.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              8. Contact
            </h2>
            <p>
              If you have questions about these terms, contact the FanZone
              project team through the contact method provided by the
              application.
            </p>
          </section>
        </div>

        <a
          href="/signup"
          className="mt-10 inline-block font-semibold text-blue-600 hover:text-orange-500"
        >
          Back to Sign Up
        </a>
      </article>
    </main>
  );
}