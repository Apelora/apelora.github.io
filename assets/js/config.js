// Where the contact form sends its messages. While `endpoint` is empty, the form opens a new public
// discussion at `discussions` with the message filled in, and the visitor posts it there. It then
// asks for no name or email address. For private messages, set `endpoint` to a form service (or
// your own program) that accepts a multipart/form-data POST and answers 2xx when it has accepted
// the message; the page shows "sent" only after such an answer.
window.APELORA_CONTACT = {
  discussions: "https://github.com/Apelora/apelora-fabric/discussions/new",
  category: "general",
  endpoint: "",
};
