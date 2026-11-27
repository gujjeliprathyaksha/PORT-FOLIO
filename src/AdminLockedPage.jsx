export default function AdminLockedPage() {
  return (
    <main className="admin-locked-page">
      <div className="admin-locked-card">
        <span>PROFILE STUDIO</span>
        <h1>Sign-in required</h1>
        <p>No authentication system or profile API is configured. The editor is available only on localhost until secure server-backed access is provided.</p>
        <a href="/">Return to portfolio</a>
      </div>
    </main>
  );
}
