export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Home page
    if (path === "/") {
      return new Response(
        `
        <h1>Feedback Insights Prototype</h1>
        <p>This is a lightweight tool to analyze product feedback.</p>
        <form method="POST" action="/submit">
        <label>Source:</label>
        <select name="source">
          <option>Support Ticket</option>
          <option>GitHub Issue</option>
          <option>Discord</option>
          <option>Twitter/X</option>
          <option>Email</option>
        </select>
        <br/><br/>
      
        <label>Feedback:</label><br/>
        <textarea name="text" rows="6" cols="60" placeholder="Paste feedback here..."></textarea>
        <br/><br/>
      
        <button type="submit">Submit feedback</button>
      </form>
      
      <p><a href="/dashboard">View Dashboard</a></p>
        `,
        { headers: { "Content-Type": "text/html" } }
      );
    }

    // Dashboard page
    if (path === "/dashboard") {
     
      return new Response(
        `
        <h2>Feedback Themes (Mock)</h2>
        <ul>
          <li>Documentation clarity</li>
          <li>Pricing confusion</li>
          <li>Performance issues</li>
        </ul>
        <p><strong>Sentiment:</strong> Mostly negative</p>
        <p><strong>Urgency:</strong> High</p>
        `,
        { headers: { "Content-Type": "text/html" } }
      );
    }
  
// Submit feedback (KV + D1)
if (path === "/submit" && request.method === "POST") {
  const form = await request.formData();
  const source = form.get("source");
  const text = form.get("text");

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await env.FEEDBACK_KV.put(
    id,
    JSON.stringify({ source, text, createdAt })
  );

  await env.DB.prepare(
    "INSERT INTO feedback (source, text, created_at) VALUES (?, ?, ?)"
  )
    .bind(source, text, createdAt)
    .run();

  return new Response(
    `
    <h2>Feedback received</h2>
    <p><strong>Source:</strong> ${source}</p>
    <pre>${text}</pre>
    <p>Saved to KV + D1</p>
    <p><a href="/">Back</a></p>
    <p><a href="/dashboard">View Dashboard</a></p>
    `,
    { headers: { "Content-Type": "text/html" } }
  );
}
    
  
    // Fallback
    return new Response("Not found", { status: 404 });
  },
};
