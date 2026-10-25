# Privacy Policy for Favorite

**Last Updated:** October 25, 2026

This policy explains what information Favorite collects, how we use it, who we share it with, and the choices you have. By signing in, you agree to this Policy and our Terms of Service.

## Early Access and Beta Testing
Favorite is currently in an active development phase. While we strive to protect your data and adhere to this policy, you acknowledge that this is a beta environment. Features may change, and we may occasionally reset or modify data for testing and debugging purposes. We advise against sharing highly sensitive personal information.


## 1. Who We Are
Favorite ("we", "us") runs this service. You can reach us at **randomfavoritee@gmail.com**.

## 2. Information We Collect

**Account information**
- Your Google email address and Google user ID, provided when you sign in with Google.
- Your account status (for example, active or banned) and the date you created your account.

**Notes**
- The text of each note (up to 250 characters).
- Who sent it and who received it.
- Its status (queued, delivered, withdrawn, expired, or deleted).
- Timestamps for when it was created, withdrawn, delivered, opened, and favorited.

**Bonds, nicknames, and chats**
- **Bonds:** the two user IDs in the bond, a hidden score, and the time it was last updated.
- **Nicknames:** the private name one user gives another. Only the person who set it can see it.
- **Chat requests:** who asked, which stage (preset or free text), and the status (pending, accepted, or declined).
- **Chat logs:** the text of chat messages, who sent them, and whether they've been read.

**Daily activity (to enforce limits)**
- How many notes you sent and favorites you gave on the current day (UTC).
- Who you were matched with that day, so the same two people aren't matched twice in a day.

**Safety and moderation records**
- **Blocks:** who blocked whom.
- **Reports:** who reported whom, the reason given, the severity, and our verdict.
- **Warning marks:** if we find a minor violation, a mark on the account that lasts until a date 7 days later.
- **Spam flags:** if an account files an unusually high number of reports in a day (more than 5), it is flagged for review.
- **Bans:** for banned accounts, the Google user ID, the reason, and the date of the ban. We use this list to check whether someone trying to sign in has been banned. We do not store the email address of banned accounts.

**Feedback**
- Anything you send us through the app's feedback form.

**Notifications (only if you turn them on)**
- The push service address (endpoint) for your browser or device (for example, the address of Google Chrome's push service), plus two encryption keys used to protect notification contents.

**Browser storage**
- Your sign-in session ("login state") is kept in your browser so you stay signed in. Your account records are stored in the Supabase cloud.

**What we do NOT collect or store**
- Passwords (Google handles your login).
- Your real name (we only get your email from Google, and we don't ask for a name).
- Phone numbers.
- Your location.
- Your browsing history outside Favorite.
- IP addresses in our app's own tables. Note that our hosting and backend providers (such as Supabase and Vercel) may log technical details, including IP addresses, at the server level for security and operations.

## 3. How We Use Your Information
- To run Favorite: sign you in, deliver notes to random users, track bonds, and enable chats.
- To enforce limits (daily send, favorite and report limits, and the once-a-day matching rule).
- To keep the service safe: automated moderation, reviewing reports, enforcing our Terms, and preventing banned users from returning.
- To send notifications you've enabled.
- To respond to feedback.
- To comply with legal obligations.

We do not sell your personal information, and we do not use it for advertising.

## 4. Who Can See What
- **Other users** see your notes and chat messages, but not who you are. They don't see your email or account details. Your nicknames for others are visible only to you.
- **We (the admin)** can access notes, chat messages, reports, and feedback. We use this access only to review reports, enforce our Terms, keep the service safe, and comply with legal requirements. Messages are not private from us.
- **Reports:** when you report someone, we see the report, the reported note, and the context needed to review it.

## 5. Service Providers We Use
We rely on the following providers to run Favorite. They process data on our behalf and under their own terms and privacy policies:
- **Supabase:** our database, authentication, and server functions. Your account records, notes, and chats are stored in Supabase's cloud, on servers in Mumbai, India.
- **Vercel:** hosts the website.
- **Google:** provides sign-in. Google handles your password and login credentials.
- **OpenAI:** We share text snippets with OpenAI solely for content moderation via their API. As per OpenAI's API policies, data sent through their API is not used to train their models
- **Browser push services:** if you enable notifications, notification contents pass through the push service run by your browser or device vendor (such as Google, Mozilla, or Apple) to reach your device. They are encrypted using the keys described above.

Your account records, notes, and chats are stored in India. Some of our providers (OpenAI for moderation, Google for sign-in, Vercel's hosting network, and browser push services) may process data outside India. We may also disclose information if required by law, court order, or a valid government request, or to protect the safety of users or the service.

## 6. How Long We Keep Your Information
- **Notes waiting to be delivered** are deleted after 7 days. **Delivered notes that go unopened** are deleted after 7 days.
- **Withdrawn notes** ("Take back") are removed from delivery and permanently deleted 7 days later. During those 7 days we keep them so we can review any reports about them.
- **Bonds and chats** are kept while the bond exists. If a bond's score drops below zero, the bond, nicknames, and chat history between you two are permanently deleted automatically. Blocking someone also ends the bond and deletes your chat history with them. You can delete your own chat messages at any time.
- **Blocks** stay in place until you unblock the person.
- **Warning marks** last 7 days and are then removed. The report that led to a mark is kept for up to 3 months, as described above.
- **Reports, our verdicts, and feedback** are permanently deleted within 3 months, even after we dismiss them in our dashboard. If a report leads to a ban, only the ban record described below is kept.
- **Spam flags** are kept for as long as the account exists and are deleted when the account is deleted.
- **Banned accounts:** the account's messages, bonds, nicknames, and related data are permanently deleted. We keep the Google user ID, the reason, and the date of the ban indefinitely, so that banned users can't sign back in.
- **Account deletion:** when you delete your account in Settings, we permanently delete your messages, bonds, chats, and related data, and remove your sign-in record. The only thing that remains is a record of whether the account was banned. This cannot be undone. We do not currently keep backups of your data, so deleted data is not retained anywhere else.

## 7. Your Choices and Rights
- **Delete your account** any time in Settings.
- **Turn push notifications on or off** in Settings and in your browser.
- **Access, correct, or delete** your information, or ask questions about how it's handled, by contacting us at **randomfavoritee@gmail.com**. We aim to respond within 2 weeks, but we can't guarantee a response time. A ban record (the Google user ID, the reason, and the date) may be kept even if you ask us to delete your data, to keep the service safe and for legal reasons.
- **Withdraw consent:** you can stop using Favorite and delete your account at any time. Deleting your account means we can no longer provide the service.
- **Complaints:** if you have a concern, contact us first at the address above. You may also have rights under applicable Indian data protection law, including the Digital Personal Data Protection Act, 2023.

## 8. Security
We protect your data with measures such as access controls on our database (row-level security, so users can only read their own records), encrypted connections, and limited admin access. No system is perfectly secure, so we cannot guarantee absolute security. If we become aware of a breach that affects you, we will notify you as required by law.

## 9. Children
Favorite is for people aged 18 and over. We do not knowingly collect information from anyone under 18. If you believe a minor is using Favorite, contact us and we will remove the account.

## 10. Changes to This Policy
We may update this Policy. For material changes, we will notify you by email or in the app. Continuing to use Favorite after changes means you accept them.

## 11. Contact
**randomfavoritee@gmail.com**