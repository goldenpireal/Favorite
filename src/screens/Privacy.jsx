import { useNavigate } from "react-router-dom";

// ---- Fill these in before publishing -------------------------------------
const CONTACT_EMAIL = "randomfavoritee@gmail.com";
const GRIEVANCE_CONTACT = ""; // optional: name of the grievance contact
const LAST_UPDATED = "October 25, 2026";
// ---------------------------------------------------------------------------

const styles = {
  page: {
    minHeight: "100vh",
    padding: "60px 20px",
    boxSizing: "border-box",
    display: "flex",
    justifyContent: "center",
    background: "#ffffff", // Pure white background
    color: "#111111", // Near-black text for high contrast
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: 750, // Optimal line length for reading
    padding: "0",
    background: "transparent", // No glass effect
    border: "none", // No borders
    lineHeight: 1.8, // Generous line height for readability
    fontSize: 17, // Comfortable reading size
  },
  back: {
    background: "transparent",
    border: "1px solid #111111", // Dark border for white background
    borderRadius: 8,
    padding: "8px 16px",
    color: "#111111",
    cursor: "pointer",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 30,
  },
  h1: { margin: "0 0 8px", fontSize: 36, fontWeight: "800" },
  h2: { margin: "32px 0 12px", fontSize: 24, fontWeight: "700" },
  h3: { margin: "24px 0 8px", fontSize: 20, fontWeight: "600" },
  meta: { margin: "0 0 32px", color: "#666666", fontSize: 15 },
  p: { margin: "12px 0" },
  ul: { margin: "12px 0", paddingLeft: 24 },
  li: { margin: "8px 0" },
};

function Section({ title, children }) {
  return (

    <section>
      <h2 style={styles.h2}>{title}</h2>
      {children}
    </section>
  );
}

function Email() {
  return CONTACT_EMAIL ? (
    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
  ) : (
    <strong>[add contact email]</strong>
  );
}

export default function Privacy() {
  const navigate = useNavigate();
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <main className="legal-page" style={styles.page}>
      <article className="legal-card" style={styles.card}>
        <button type="button" onClick={goBack} style={styles.back}>
          ← Back
        </button>

        <h1 style={styles.h1}>Privacy Policy for Favorite</h1>
        <p style={styles.meta}>Last updated: {LAST_UPDATED}</p>

        <p style={styles.p}>
          This policy explains what information Favorite collects, how we use it, who we share it
          with, and the choices you have. By signing in, you agree to this Policy and our Terms of
          Service.
        </p>

        <h3 style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.4rem' }}>Early Access & Beta Testing</h3>
        <p style={{ marginBottom: '1.5rem' }}>
          Favorite is currently in an active development phase. While we strive to protect your data and adhere to this policy, you acknowledge that this is a beta environment. Features may change, and we may occasionally reset or modify data for testing and debugging purposes. We advise against sharing highly sensitive personal information.
        </p>

        <Section title="1. Who We Are">
          <p style={styles.p}>
            Favorite (“we”, “us”) runs this service. You can reach us at <Email />.
          </p>
        </Section>

        <Section title="2. Information We Collect">
          <h3 style={styles.h3}>Account information</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>
              Your Google email address and Google user ID, provided when you sign in with Google.
            </li>
            <li style={styles.li}>
              Your account status (for example, active or banned) and the date you created your
              account.
            </li>
          </ul>

          <h3 style={styles.h3}>Notes</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>The text of each note (up to 250 characters).</li>
            <li style={styles.li}>Who sent it and who received it.</li>
            <li style={styles.li}>
              Its status (queued, delivered, withdrawn, expired, or deleted).
            </li>
            <li style={styles.li}>
              Timestamps for when it was created, withdrawn, delivered, opened, and favorited.
            </li>
          </ul>

          <h3 style={styles.h3}>Bonds, nicknames, and chats</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Bonds:</strong> the two user IDs in the bond, a hidden score, and the time it
              was last updated.
            </li>
            <li style={styles.li}>
              <strong>Nicknames:</strong> the private name one user gives another. Only the person who
              set it can see it.
            </li>
            <li style={styles.li}>
              <strong>Chat requests:</strong> who asked, which stage (preset or free text), and the
              status (pending, accepted, or declined).
            </li>
            <li style={styles.li}>
              <strong>Chat logs:</strong> the text of chat messages, who sent them, and whether
              they’ve been read.
            </li>
          </ul>

          <h3 style={styles.h3}>Daily activity (to enforce limits)</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>
              How many notes you sent and favorites you gave on the current day (UTC).
            </li>
            <li style={styles.li}>
              Who you were matched with that day, so the same two people aren’t matched twice in a
              day.
            </li>
          </ul>

          <h3 style={styles.h3}>Safety and moderation records</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Blocks:</strong> who blocked whom.
            </li>
            <li style={styles.li}>
              <strong>Reports:</strong> who reported whom, the reason given, the severity, and our
              verdict.
            </li>
            <li style={styles.li}>
              <strong>Warning marks:</strong> if we find a minor violation, a mark on the account that
              lasts until a date 7 days later.
            </li>
            <li style={styles.li}>
              <strong>Spam flags:</strong> if an account files an unusually high number of reports in
              a day (more than 5), it is flagged for review.
            </li>
            <li style={styles.li}>
              <strong>Bans:</strong> for banned accounts, the Google user ID, the reason, and the date
              of the ban. We use this list to check whether someone trying to sign in has been
              banned. We do not store the email address of banned accounts.
            </li>
          </ul>

          <h3 style={styles.h3}>Feedback</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>Anything you send us through the app’s feedback form.</li>
          </ul>

          <h3 style={styles.h3}>Notifications (only if you turn them on)</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>
              The push service address (endpoint) for your browser or device (for example, the
              address of Google Chrome’s push service), plus two encryption keys used to protect
              notification contents.
            </li>
          </ul>

          <h3 style={styles.h3}>Browser storage</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>
              Your sign-in session (“login state”) is kept in your browser so you stay signed in. Your
              account records are stored in the Supabase cloud.
            </li>
          </ul>

          <h3 style={styles.h3}>What we do NOT collect or store</h3>
          <ul style={styles.ul}>
            <li style={styles.li}>Passwords (Google handles your login).</li>
            <li style={styles.li}>
              Your real name (we only get your email from Google, and we don’t ask for a name).
            </li>
            <li style={styles.li}>Phone numbers.</li>
            <li style={styles.li}>Your location.</li>
            <li style={styles.li}>Your browsing history outside Favorite.</li>
            <li style={styles.li}>
              IP addresses in our app’s own tables. Note that our hosting and backend providers (such
              as Supabase and Vercel) may log technical details, including IP addresses, at the
              server level for security and operations.
            </li>
          </ul>
        </Section>

        <Section title="3. How We Use Your Information">
          <ul style={styles.ul}>
            <li style={styles.li}>
              To run Favorite: sign you in, deliver notes to random users, track bonds, and enable
              chats.
            </li>
            <li style={styles.li}>
              To enforce limits (daily send, favorite and report limits, and the once-a-day matching
              rule).
            </li>
            <li style={styles.li}>
              To keep the service safe: automated moderation, reviewing reports, enforcing our Terms,
              and preventing banned users from returning.
            </li>
            <li style={styles.li}>To send notifications you’ve enabled.</li>
            <li style={styles.li}>To respond to feedback.</li>
            <li style={styles.li}>To comply with legal obligations.</li>
          </ul>
          <p style={styles.p}>
            We do not sell your personal information, and we do not use it for advertising.
          </p>
        </Section>

        <Section title="4. Who Can See What">
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Other users</strong> see your notes and chat messages, but not who you are. They
              don’t see your email or account details. Your nicknames for others are visible only to
              you.
            </li>
            <li style={styles.li}>
              <strong>We (the admin)</strong> can access notes, chat messages, reports, and feedback.
              We use this access only to review reports, enforce our Terms, keep the service safe, and
              comply with legal requirements. Messages are not private from us.
            </li>
            <li style={styles.li}>
              <strong>Reports:</strong> when you report someone, we see the report, the reported note,
              and the context needed to review it.
            </li>
          </ul>
        </Section>

        <Section title="5. Service Providers We Use">
          <p style={styles.p}>
            We rely on the following providers to run Favorite. They process data on our behalf and
            under their own terms and privacy policies:
          </p>
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Supabase:</strong> our database, authentication, and server functions. Your
              account records, notes, and chats are stored in Supabase’s cloud, on servers in Mumbai,
              India.
            </li>
            <li style={styles.li}>
              <strong>Vercel:</strong> hosts the website.
            </li>
            <li style={styles.li}>
              <strong>Google:</strong> provides sign-in. Google handles your password and login
              credentials.
            </li>
            <li style={styles.li}>
              <strong>OpenAI:</strong> We share text snippets with OpenAI solely for content moderation 
              via their API. As per OpenAI's API policies, data sent through their API is not used to
               train their models See{" "}
              <a href="https://openai.com/policies/privacy-policy" target="_blank" rel="noreferrer">
                OpenAI’s privacy policy
              </a>
              .
            </li>
            <li style={styles.li}>
              <strong>Browser push services:</strong> if you enable notifications, notification
              contents pass through the push service run by your browser or device vendor (such as
              Google, Mozilla, or Apple) to reach your device. They are encrypted using the keys
              described above.
            </li>
          </ul>
          <p style={styles.p}>
            Your account records, notes, and chats are stored in India. Some of our providers (OpenAI
            for moderation, Google for sign-in, Vercel’s hosting network, and browser push services)
            may process data outside India. We may also disclose information if required by law,
            court order, or a valid government request, or to protect the safety of users or the
            service.
          </p>
        </Section>

        <Section title="6. How Long We Keep Your Information">
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Notes waiting to be delivered</strong> are deleted after 7 days.{" "}
              <strong>Delivered notes that go unopened</strong> are deleted after 7 days.
            </li>
            <li style={styles.li}>
              <strong>Withdrawn notes</strong> (“Take back”) are removed from delivery and permanently
              deleted 7 days later. During those 7 days we keep them so we can review any reports
              about them.
            </li>
            <li style={styles.li}>
              <strong>Bonds and chats</strong> are kept while the bond exists. If a bond’s score drops
              below zero, the bond, nicknames, and chat history between you two are permanently
              deleted automatically. Blocking someone also ends the bond and deletes your chat history
              with them. You can delete your own chat messages at any time.
            </li>
            <li style={styles.li}>
              <strong>Blocks</strong> stay in place until you unblock the person.
            </li>
            <li style={styles.li}>
              <strong>Warning marks</strong> last 7 days and are then removed. The report that led to
              a mark is kept for up to 3 months, as described below.
            </li>
            <li style={styles.li}>
              <strong>Reports, our verdicts, and feedback</strong> are permanently deleted within 3
              months, even after we dismiss them in our dashboard. If a report leads to a ban, only
              the ban record described below is kept.
            </li>
            <li style={styles.li}>
              <strong>Spam flags</strong> are kept for as long as the account exists and are deleted
              when the account is deleted.
            </li>
            <li style={styles.li}>
              <strong>Banned accounts:</strong> the account’s messages, bonds, nicknames, and related
              data are permanently deleted. We keep the Google user ID, the reason, and the date of
              the ban indefinitely, so that banned users can’t sign back in.
            </li>
            <li style={styles.li}>
              <strong>Account deletion:</strong> when you delete your account in Settings, we
              permanently delete your messages, bonds, chats, and related data, and remove your
              sign-in record. The only thing that remains is a record of whether the account was
              banned. This cannot be undone. We do not currently keep backups of your data, so
              deleted data is not retained anywhere else.
            </li>
          </ul>
        </Section>

        <Section title="7. Your Choices and Rights">
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Delete your account</strong> any time in Settings.
            </li>
            <li style={styles.li}>
              <strong>Turn push notifications on or off</strong> in Settings and in your browser.
            </li>
            <li style={styles.li}>
              <strong>Access, correct, or delete</strong> your information, or ask questions about
              how it’s handled, by contacting us at <Email />. We aim to respond within 2 weeks, but
              we can’t guarantee a response time. A ban record (the Google user ID, the reason, and
              the date) may be kept even if you ask us to delete your data, to keep the service safe
              and for legal reasons.
            </li>
            <li style={styles.li}>
              <strong>Withdraw consent:</strong> you can stop using Favorite and delete your account
              at any time. Deleting your account means we can no longer provide the service.
            </li>
            <li style={styles.li}>
              <strong>Complaints:</strong> if you have a concern, contact us first at the address
              above
              {GRIEVANCE_CONTACT ? ` (grievance contact: ${GRIEVANCE_CONTACT})` : ""}. You may also
              have rights under applicable Indian data protection law, including the Digital Personal
              Data Protection Act, 2023.
            </li>
          </ul>
        </Section>

        <Section title="8. Security">
          <p style={styles.p}>
            We protect your data with measures such as access controls on our database (row-level
            security, so users can only read their own records), encrypted connections, and limited
            admin access. No system is perfectly secure, so we cannot guarantee absolute security. If
            we become aware of a breach that affects you, we will notify you as required by law.
          </p>
        </Section>

        <Section title="9. Children">
          <p style={styles.p}>
            Favorite is for people aged 18 and over. We do not knowingly collect information from
            anyone under 18. If you believe a minor is using Favorite, contact us and we will remove
            the account.
          </p>
        </Section>

        <Section title="10. Changes to This Policy">
          <p style={styles.p}>
            We may update this Policy. For material changes, we will notify you by email or in the
            app. Continuing to use Favorite after changes means you accept them.
          </p>
        </Section>

        <Section title="11. Contact">
          <p style={styles.p}>
            <Email />
            {GRIEVANCE_CONTACT ? ` — grievance contact: ${GRIEVANCE_CONTACT}` : ""}
          </p>
        </Section>
      </article>
    </main>
  );
}