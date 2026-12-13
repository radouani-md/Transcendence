export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <article className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm md:p-12">
        <h1 className="mb-3 text-3xl font-bold text-gray-900">
          Privacy Policy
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
              FanZone respects your privacy. This policy explains what
              information the platform may collect, why it is used, and the
              choices available to users when using our football community
              platform.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              2. Information You Provide
            </h2>
            <p>
              When you create or use an account, the platform may process
              information such as your full name, username, email address,
              password credentials, and profile picture if you choose to
              provide one. Information you submit through community features
              may also be processed.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              3. How Information Is Used
            </h2>
            <p>
              Information is used to create and manage accounts, provide
              platform features, support account security, display profile
              information, maintain the service, and help moderate community
              content.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              4. Password and Account Security
            </h2>
            <p>
              Passwords should be protected and must not be shared with other
              users. The application is intended to use appropriate security
              measures to protect account credentials and personal
              information. No online service can guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              5. Sharing of Information
            </h2>
            <p>
              FanZone should only make profile or community information
              visible according to the platform's features and settings.
              Personal information should not be disclosed to third parties
              except where necessary to operate the service, where you consent,
              or where disclosure is required by applicable law.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              6. Data Retention
            </h2>
            <p>
              Account and related information may be retained while an account
              is active and for as long as reasonably necessary for the
              purposes described in this policy, including security,
              moderation, and legal obligations. The final retention periods
              should be defined by the FanZone team.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              7. Your Choices and Rights
            </h2>
            <p>
              You may review the account information made available through
              the application and request correction or deletion where
              applicable. Requests should be directed to the FanZone project
              team through the contact method provided by the application.
              Your rights may depend on the laws that apply to you.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              8. Changes to This Policy
            </h2>
            <p>
              This policy may be updated as FanZone develops or its data
              practices change. Any updated version will be published on this
              page with a revised update date.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              9. Contact
            </h2>
            <p>
              For privacy questions or requests concerning your information,
              contact the FanZone project team through the contact method
              provided by the application.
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