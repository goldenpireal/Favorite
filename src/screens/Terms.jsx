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

export default function Terms() {
  const navigate = useNavigate();
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <main className="legal-page" style={styles.page}>
      <article className="legal-card" style={styles.card}>
        <button type="button" onClick={goBack} style={styles.back}>
          ← Back
        </button>

        <h1 style={styles.h1}>Terms of Service for Favorite</h1>
        <p style={styles.meta}>Last updated: {LAST_UPDATED}</p>

        <p style={styles.p}>
          Welcome to Favorite. By signing in or using the app, you agree to these Terms and to our
          Privacy Policy. If you don’t agree, please don’t use Favorite.
        </p>

        <h3 style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.4rem' }}>Beta Service Disclaimer</h3>
        <p style={{ marginBottom: '1.5rem' }}>
          The Service is provided as a beta product. It may contain bugs, errors, or inaccuracies. We do not guarantee that the Service will be uninterrupted, secure, or error-free. You agree that we shall not be liable for any loss of data, downtime, or damages resulting from the use of this early development build.
        </p>

        <Section title="1. Eligibility">
          <p style={styles.p}>
            You must be at least <strong>18 years old</strong> to use Favorite. When you sign in, you
            confirm that you are 18 or older by ticking the age checkbox. We do not knowingly allow
            minors on the platform, and we will remove accounts we believe belong to someone under 18.
          </p>
        </Section>

        <Section title="2. How Favorite Works">
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Notes:</strong> You can write short notes (up to 250 characters). Notes are
              delivered to random strangers, and you won’t know who receives them.
            </li>
            <li style={styles.li}>
              <strong>Favorites and bonds:</strong> When you receive a note, you can “Favorite” it.
              This creates a <strong>bond</strong> between you and the sender. Bonds have a hidden
              score that grows when you favorite each other’s notes and fades when notes you receive
              go unfavorited.
            </li>
            <li style={styles.li}>
              <strong>Chats:</strong> As a bond grows, you can request a chat. Chats start with preset
              messages, and free-text messaging unlocks only at higher bond levels, and only if both
              people agree.
            </li>
            <li style={styles.li}>
              <strong>Limits:</strong> We limit how many notes you can send, favorites you can give,
              and reports you can file each day, and how often two people can be matched. A “day”
              means a UTC day, so limits reset at midnight UTC (5:30 AM India time). These limits may
              change. A note you take back still counts toward your daily limit.
            </li>
            <li style={styles.li}>
              <strong>No guarantees:</strong> We don’t guarantee that a note will be delivered or read.
              Notes that aren’t delivered or opened within 7 days expire and are deleted.
            </li>
            <li style={styles.li}>
              <strong>Fading bonds:</strong> If a bond’s score drops below zero, the bond ends and the
              chat history between you is permanently and automatically deleted.
            </li>
          </ul>
          <p style={styles.p}>
            Favorite is currently in testing, so features, limits, and rules may change, and the
            service may be interrupted or stopped.
          </p>
        </Section>

        <Section title="3. User Conduct">
          <p style={styles.p}>
            Favorite is built on anonymity, but anonymity does not mean consequence-free. You agree
            NOT to:
          </p>
          <ul style={styles.ul}>
            <li style={styles.li}>Send hate speech, harassment, or threats.</li>
            <li style={styles.li}>
              Share sexually explicit content, illegal content, or content promoting self-harm.
            </li>
            <li style={styles.li}>Spam, or try to manipulate the matching, bond, or scoring systems.</li>
            <li style={styles.li}>Impersonate others, or try to find out who another user is.</li>
            <li style={styles.li}>
              Work around limits, blocks, or bans, including by creating new accounts after a ban.
            </li>
            <li style={styles.li}>Use bots, scripts, or other automated means to use the app.</li>
            <li style={styles.li}>File false or spam reports, or misuse the reporting system.</li>
          </ul>
        </Section>

        <Section title="4. Your Content">
          <p style={styles.p}>
            You keep ownership of what you write. By sending notes or chat messages, you give us
            permission to store, process, and show them to the people they are sent to, as needed to
            run Favorite and enforce these Terms.
          </p>
        </Section>

        <Section title="5. Anonymity and Our Access">
          <p style={styles.p}>
            Your notes and chats are anonymous <strong>to other users</strong>, but they are{" "}
            <strong>not private from us</strong>.
          </p>
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Sign-in:</strong> Google handles your login. We never see or store your
              password, and we don’t ask for your name. We store your Google email address and Google
              user ID, your account status, and the date you joined.
            </li>
            <li style={styles.li}>
              <strong>Storage:</strong> Notes, chat messages, and account records are stored on our
              servers, hosted with our backend provider, Supabase, on servers in Mumbai, India.
            </li>
            <li style={styles.li}>
              <strong>Our access:</strong> We may access notes, chats, and reports only to review
              reports, enforce these Terms, keep the service safe, or comply with legal requirements.
              We do not read messages for other purposes, and we do not sell your data.
            </li>
            <li style={styles.li}>
              <strong>Automated checks:</strong> Before a note is sent, its text is checked by an
              automated moderation service from a third-party provider (OpenAI). Notes that are
              flagged may be blocked. No filter is perfect, so some harmful content may still get
              through.
            </li>
            <li style={styles.li}>
              <strong>Legal requests:</strong> We may share information if required by law or a valid
              legal request.
            </li>
          </ul>
          <p style={styles.p}>Our Privacy Policy explains exactly what we store and for how long.</p>
        </Section>

        <Section title="6. Blocking and Reporting">
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>Blocking:</strong> Blocks are silent (the other person isn’t told) and stay in
              place until you unblock. Blocking someone ends your bond and deletes your chat history
              with them. If you unblock them, the bond restarts from zero.
            </li>
            <li style={styles.li}>
              <strong>Reporting:</strong> Reporting a user or note also blocks that user and removes
              the note from your view. Reports are sent to us for review. We may review reports, but
              we don’t promise a response time or a specific outcome.
            </li>
            <li style={styles.li}>
              <strong>Safety records:</strong> For safety, we keep records of blocks, reports (who
              reported whom, the reason, and our decision), warning marks, and spam flags. Reports and
              feedback are permanently deleted within 3 months, even after we mark them as handled. If
              a report leads to a ban, only the ban record described in Section 7 is kept.
            </li>
            <li style={styles.li}>
              <strong>Report limits:</strong> If you file an unusually high number of reports in a
              day, your account may be flagged for review, and we may restrict it if the reports are
              found to be spam or abuse.
            </li>
          </ul>
        </Section>

        <Section title="7. Moderation and Enforcement">
          <p style={styles.p}>
            We may take action on accounts that break these Terms, depending on how serious the
            violation is:
          </p>
          <ul style={styles.ul}>
            <li style={styles.li}>
              <strong>No action</strong> if a report isn’t proven.
            </li>
            <li style={styles.li}>
              <strong>Temporary restriction:</strong> a warning mark on the account for a limited
              period (currently 7 days), and a reduction in the account’s bond scores.
            </li>
            <li style={styles.li}>
              <strong>Permanent ban:</strong> the account and its messages, bonds, chats, and related
              data are permanently deleted. We keep a record of banned accounts (the Google user ID,
              the reason, and the date) indefinitely, so that banned people can’t sign back in.
            </li>
          </ul>
          <p style={styles.p}>
            We may suspend or terminate accounts at our discretion, with or without notice. We may
            also restrict accounts that misuse the reporting system.
          </p>
        </Section>

        <Section title="8. Data Retention and Deletion (Summary)">
          <ul style={styles.ul}>
            <li style={styles.li}>
              Notes waiting to be delivered, and delivered notes that go unopened, are deleted after 7
              days.
            </li>
            <li style={styles.li}>
              If you “Take back” a note, it is removed from delivery and permanently deleted 7 days
              later. (During those 7 days we keep it so we can review any reports about it.)
            </li>
            <li style={styles.li}>You can delete your own chat messages at any time.</li>
            <li style={styles.li}>
              Reports and feedback are permanently deleted within 3 months. Warning marks are removed
              after 7 days. Other safety records (blocks and spam flags) are kept while your account
              exists and are deleted when you delete your account.
            </li>
            <li style={styles.li}>
              Records of banned accounts (the Google user ID, the reason, and the date) are kept
              indefinitely. We do not keep the email address of banned accounts.
            </li>
            <li style={styles.li}>
              When you delete your account in Settings, your messages, bonds, chats, and related data
              are permanently deleted, and your sign-in record is removed. The only thing that
              remains is a record of whether an account was banned. This action cannot be undone.
            </li>
          </ul>
        </Section>

        <Section title="9. If You’re Struggling">
          <p style={styles.p}>
            Favorite is not a crisis service, and we cannot respond to emergencies. If you or someone
            you know is in distress, please contact local emergency services or a helpline. In India,
            you can call Tele-MANAS at 14416 or 1-800-891-4416.
          </p>
        </Section>

        <Section title="10. Disclaimers and Limitation of Liability">
          <p style={styles.p}>
            Favorite is provided “as is” and “as available,” without warranties of any kind. Because
            notes come from strangers, you may see content you find upsetting or inappropriate even
            with moderation in place. To the extent permitted by law, we are not responsible for user
            content, or for emotional, psychological, or financial harm resulting from your use of the
            app. Use at your own risk.
          </p>
        </Section>

        <Section title="11. Indemnity">
          <p style={styles.p}>
            You agree to be responsible for any claims or losses that arise from your breach of these
            Terms or your misuse of Favorite.
          </p>
        </Section>

        <Section title="12. Changes to These Terms">
          <p style={styles.p}>
            We may update these Terms. For material changes, we will notify you by email or in the
            app. Continuing to use Favorite after changes means you accept them.
          </p>
        </Section>

        <Section title="13. Governing Law and Contact">
          <p style={styles.p}>
            These Terms are governed by the laws of India, and the courts at Alappuzha, Kerala have
            jurisdiction. If any part of these Terms is found unenforceable, the rest remains in
            effect.
          </p>
          <p style={styles.p}>
            For questions, reports, or complaints, contact: <Email />.
            {GRIEVANCE_CONTACT ? ` Grievance contact: ${GRIEVANCE_CONTACT}.` : ""}
          </p>
        </Section>
      </article>
    </main>
  );
}
