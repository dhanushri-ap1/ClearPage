"use client";

import Link from "next/link";
import { BookOpen, Camera } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

export function IngestionHub() {
  const { documents, currentDoc, openDocument } = useApp();

  return (
    <div className="study-home library-page">
      <header className="page-heading">
        <div><h1>Library</h1><p className="muted mt-2">Choose a lesson to open.</p></div>
        <Link href="/student/scan" className="btn btn-primary"><Camera size={19} aria-hidden="true" /> Scan new material</Link>
      </header>
      {documents.length === 0 ? (
        <p>Add your first lesson by scanning a page.</p>
      ) : (
        <ul className="study-list library-list" aria-label="Study material">
          {documents.map((doc) => {
            const completed = doc.topics.filter(({ status }) => status === "completed").length;
            const selected = currentDoc.id === doc.id;
            return (
              <li className="document-row" key={doc.id}>
                <BookOpen size={22} aria-hidden="true" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <h2 className="row-title break-words">{doc.title}</h2>
                  <p className="muted text-sm mt-1">
                    {doc.fileType === "image" ? "Scanned notes" : doc.fileType.toUpperCase()} · {completed} of {doc.topics.length} topics done
                  </p>
                </div>
                <Link href="/student/reader" onClick={() => openDocument(doc)} className="btn btn-secondary"
                  aria-label={`${selected ? "Continue" : "Study"} ${doc.title}`}>{selected ? "Continue" : "Study"}</Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
