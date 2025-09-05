import { Form, useActionData } from "@remix-run/react";
import type { ActionFunction } from "@remix-run/node";

export const action: ActionFunction = async ({ request }) => {
  const formData = await request.formData();
  const name = formData.get("name");
  const email = formData.get("email");
  const message = formData.get("message");

  // Here you can handle the form data (e.g., save to DB, send email)
  // For demo, just return a success message
  return { success: true, name };
};

export default function AddVolume() {
  const data = useActionData<typeof action>();

  return (
    <div>
      <h1>Contact Form</h1>
      {data?.success ? (
        <p>Thank you, {data.name}! Your message has been sent.</p>
      ) : (
        <Form method="post">
          <label>
            Name:
            <input type="text" name="name" required />
          </label>
          <br />
          <label>
            Email:
            <input type="email" name="email" required />
          </label>
          <br />
          <label>
            Message:
            <textarea name="message" required />
          </label>
          <br />
          <button type="submit">Send</button>
        </Form>
      )}
    </div>
  );
}