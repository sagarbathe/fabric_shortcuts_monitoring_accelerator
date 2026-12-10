import { ArrowUpRight } from "lucide-react";
import { currentDocumentationUrl, faqRepositoryUrl, faqSections, faqSourceRevision, faqSources } from "@/lib/faq-content";

export function MonitoringFaq() {
    return <section aria-labelledby="faq-title" className="space-y-6">
        <header className="insight-note space-y-3">
            <h2 id="faq-title" className="text-600 font-semibold text-emphasis-foreground">Shortcut Monitoring FAQ</h2>
            <p className="text-300 text-muted-foreground">Plain-language guidance for interpreting the numbers, understanding coverage, and separating implemented behavior from future design. Open a question to read its answer and the relevant source.</p>
            <p className="text-200 text-muted-foreground">
                Reviewed December 10, 2026 against the solution presentation and{" "}
                <a className="faq-link" href={faqRepositoryUrl} target="_blank" rel="noopener noreferrer">
                    repository revision {faqSourceRevision.slice(0, 7)}<ArrowUpRight className="icon-size-200" aria-hidden="true" />
                </a>. Detector code takes precedence where older design prose differs. Examples below illustrate the rules; they are not live metrics.
            </p>
            <p className="text-200 text-muted-foreground"><a className="faq-link" href={currentDocumentationUrl} target="_blank" rel="noopener noreferrer">Current setup and operating guides<ArrowUpRight className="icon-size-200" aria-hidden="true" /></a></p>
            <nav aria-label="FAQ topics" className="flex flex-wrap gap-2">
                {faqSections.map(section => <a key={section.id} className="toolbar-button" href={`#faq-${section.id}`}>{section.title}</a>)}
            </nav>
        </header>
        {faqSections.map(section => <section key={section.id} aria-labelledby={`faq-${section.id}`} className="space-y-3">
            <h3 id={`faq-${section.id}`} className="scroll-mt-6 text-500 font-semibold text-emphasis-foreground">{section.title}</h3>
            {section.entries.map(entry => <details key={entry.id} className="faq-question rounded-2xl border border-border bg-card">
                <summary className="cursor-pointer rounded-2xl p-5 text-300 font-semibold text-emphasis-foreground">{entry.question}</summary>
                <div className="space-y-3 px-5 pb-5 text-300 leading-400">
                    {entry.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                    {entry.example && <p className="rounded-xl border border-border bg-accent p-4">{entry.example}</p>}
                    <ul aria-label={`Sources for ${entry.question}`} className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3">
                        {entry.sources.map(key => <li key={key}>
                            <a className="faq-link text-200" href={faqSources[key].href} target="_blank" rel="noopener noreferrer">
                                {faqSources[key].label}<ArrowUpRight className="icon-size-200" aria-hidden="true" />
                            </a>
                        </li>)}
                    </ul>
                </div>
            </details>)}
        </section>)}
    </section>;
}
