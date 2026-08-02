export default function FaqPage() {
  const questions = [
    "Do you offer Cash on Delivery?",
    "How long does delivery take?",
    "Are your chappals handmade?",
    "Can I exchange my size?",
  ];

  return (
    <section className="container page section static-page">
      <div className="page-heading">
        <p className="eyebrow">LALOONA COLLECTION</p>
        <h1>Frequently Asked Questions</h1>
        <p>Everything you need to know.</p>
      </div>
      <div className="faq-list">
        {questions.map((question) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>
              Yes. Our team provides support through WhatsApp and phone. Contact
              us for help with delivery, sizing, exchanges and product care.
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
