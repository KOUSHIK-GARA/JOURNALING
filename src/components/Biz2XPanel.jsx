import { useState, useEffect } from "react";

export default function Biz2XPanel({ onClose }) {
  const [tab, setTab] = useState("company");

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className="biz2x-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="biz2x-title">
      <div className="biz2x-panel" onClick={(e) => e.stopPropagation()}>
        <div className="biz2x-header">
          <h2 id="biz2x-title">Biz2X</h2>
          <button type="button" className="biz2x-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="biz2x-tabs">
          <button
            type="button"
            className={tab === "company" ? "active" : ""}
            onClick={() => setTab("company")}
          >
            Company
          </button>
          <button
            type="button"
            className={tab === "projects" ? "active" : ""}
            onClick={() => setTab("projects")}
          >
            Projects
          </button>
        </div>
        <div className="biz2x-body">
          {tab === "company" && (
            <div className="biz2x-content">
              <h3>Company</h3>
              <p>
                <strong>Biz2Credit</strong> and <strong>Biz2X</strong> are two sides of the same coin.
              </p>
              <p>While they share the same DNA, they serve different audiences: one is a direct lender to small businesses, and the other is a software provider for banks.</p>
              <blockquote>
                Think of it like a bakery: Biz2Credit sells the bread (loans), while Biz2X sells the oven and the secret recipe (the platform) to other bakeries.
              </blockquote>
              <div className="biz2x-subsection">
                <h4>Biz2Credit: The Direct Marketplace (B2C)</h4>
                <p>Launched in 2007, Biz2Credit is an online marketplace that connects <strong>small and mid-sized businesses (SMBs)</strong> with financing.</p>
                <ul>
                  <li>It streamlines the loan application process, which historically was a nightmare of paperwork for small business owners. They offer working capital, term loans, and SBA loans.</li>
                  <li>They use a proprietary Risk Score system to evaluate businesses faster than traditional banks, often providing funding in as little as 24–48 hours.</li>
                </ul>
              </div>
              <div className="biz2x-subsection">
                <h4>Biz2X: The SaaS Platform (B2B)</h4>
                <p>Biz2X is the <strong>technology spin-off</strong> of Biz2Credit. It is a &quot;Software-as-a-Service&quot; (SaaS) platform designed for <strong>banks and financial institutions</strong>.</p>
                <ul>
                  <li>It allows traditional banks to &quot;digitize&quot; their lending. Instead of a bank building its own tech from scratch, they license Biz2X to manage their loan applications, risk assessment, and closing processes.</li>
                  <li>It uses AI and machine learning models to automate credit monitoring and help banks decide who to lend to more accurately.</li>
                  <li>It helps old-school banks compete with modern FinTech startups by making their lending process fast and mobile-friendly.</li>
                </ul>
              </div>
            </div>
          )}
          {tab === "projects" && (
            <div className="biz2x-content biz2x-projects">
              <h3>Projects</h3>

              <div className="biz2x-project">
                <h4>Portals</h4>
                <p><strong>Customer Portal</strong>, <strong>Banker Portal</strong></p>
                <p>Customer Portal is a Public portal and has Public URLs. Banker Portal is a Private portal and has Private URLs.</p>
              </div>

              <div className="biz2x-project">
                <h4>Rule Engine</h4>
                <ul>
                  <li>Rule Engine helps to reduce loan processing time by automating business rules spanning eligibility, document collection, fraud detection, risk assessment.</li>
                  <li>This microservice is integrated to the core in both the banker and customer journeys.</li>
                  <li>For example, in the customer journey the customer enters his details and tries to move to the next page; according to the bank configured rules, loan generation is denied for the provided zip code location. The customer cannot move because the button gets disabled and the loan application gets knocked out there itself.</li>
                  <li>This microservice has a UI platform as well which can be used by bankers to modify the decision rules and conditions in the loan generation process. Matrix, Automations, Rules, Attributes are entities of rule engine.</li>
                  <li>The banker can create 1000s of rules and automations; each automation is mapped with a specific trigger.</li>
                  <li>Throughout the banker and customer journeys at various points rule engine is invoked; these points are known as triggers (what triggered invocation of rule engine). All the automations and rules mapped with that trigger get invoked, and further actions after invoked are executed after evaluating the expressions of rules and automations.</li>
                  <li>Further actions can be triggering an email, sending a message, invoking another API synchronously or asynchronously or executing another automation etc.</li>
                </ul>
              </div>

              <div className="biz2x-project">
                <h4>Meta Service</h4>
                <ul>
                  <li>It is a metadata ecosystem, an upstream microservice, used across the organization; it contains meta information of all the attributes used across clients and geographies.</li>
                  <li>Meta information of an attribute (name, age, loan amount) includes display name, tags, datatype, source type, source path, geography, product etc.</li>
                  <li>It also contains Masters for document types, checklists, letters — fixed collection of entities maintained in the file system which eventually get seeded into the db.</li>
                  <li>Applied Abstract Factory design for entity resolution and made availability-over-consistency CAP trade-offs for real-time processing; exposed metadata via idempotent REST APIs, consumed by 10+ services with 90% uptime.</li>
                  <li>Attributes, Admin Widgets, Masters → 1st level of factory abstraction.</li>
                  <li>Meta attributes, custom attributes, document widgets, letter widgets, user management widgets, data dropdown widgets, Document type masters, checklist masters, letter masters → 2nd level of factory abstraction.</li>
                </ul>
              </div>

              <div className="biz2x-project">
                <h4>Bank Statement Parser</h4>
                <ul>
                  <li>Parser microservice is built using the Template Method pattern and JAXB for XML based parsed data, streamlining the creation of parsing configurations and enabling support for 80+ bank formats.</li>
                  <li>Key entities extracted from the bank statement PDF: From Date, To Date, Account Number, Account Info, Customer Info, Transactions, reconcile verification.</li>
                  <li>First we parse the PDF into XML formats and analyze the XML; we use two ways of extracting information based on key strings: <strong>Single Line Information Extraction</strong> (information in a single line) and <strong>Block Information Extraction</strong> (information in multiple lines). These form a blueprint for each type of bank statement.</li>
                  <li>The microservice reads through the blueprint (configuration) and extracts information accordingly.</li>
                  <li>We extract information from scanned PDFs with the help of AWS Textract.</li>
                  <li>For PDFs that neither fit our blueprints nor scanned PDFs, we engineered an intelligent fallback system that automatically detects and routes only un-parsable documents (25%) to third-party services, reducing annual costs by $24K (75% savings).</li>
                </ul>
              </div>

              <div className="biz2x-project">
                <h4>Template Configurator</h4>
                <ul>
                  <li>Challenging project on the UI side: building a letter editor. In the banker journey there are use cases of sending document mails, letters, etc., which were completely built by developers using Handlebars.</li>
                  <li>Even for small textual changes, bankers relied on developers and a full software development cycle. The task was to give bankers the ability to build templates without writing Handlebars code.</li>
                  <li>After thorough research, we leveraged GrapesJS&apos;s non-WYSIWYG features and built this template editor. Most editors are WYSIWYG; with GrapesJS non-WYSIWYG we segregated the model and view — for the end user it&apos;s drag-and-drop Blocks/Components but behind the scenes they are writing Handlebars code.</li>
                  <li>We store content in Handlebars tech stack rather than HTML.</li>
                  <li>This project is not a replacement of the existing flow but gives the end user full control over template creation, reducing developer dependency and enabling faster time-to-market.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
