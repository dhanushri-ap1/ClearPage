"use client";

import React from "react";
import Link from "next/link";
import { 
  Check, 
  Play, 
  Lock, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  BookOpen, 
  Award,
  Zap,
  Flame,
  Star
} from "lucide-react";
import { DocumentTopic, useApp } from "@/lib/context/AppContext";
import { ClearPageMascot } from "@/components/brand/ClearPageMascot";

interface VisualLearningPathProps {
  onSelectTopic?: (topic: DocumentTopic) => void;
}

export function VisualLearningPath({ onSelectTopic }: VisualLearningPathProps) {
  const { currentDoc, activeTopic, setActiveTopic, updateDocumentProgress, showToast } = useApp();

  const handleTopicClick = (topic: DocumentTopic) => {
    setActiveTopic(topic);
    if (onSelectTopic) onSelectTopic(topic);
    showToast(`Jumped to: ${topic.title}`);
  };

  return (
    <div className="bg-white rounded-md p-6 sm:p-8 border border-[#D7DFD9] shadow-none space-y-8">
      {/* Header section with course title and mascot encouragement */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D7DFD9]">
        <div className="flex items-center gap-3.5">
          <ClearPageMascot size="md" expression="excited" />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6F7D72]">
              JOURNEY OVERVIEW
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#164430] font-fun">
              {currentDoc.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-[#F4F6F5] px-3.5 py-1.5 rounded-md border border-[#EBE4D6]">
          <Flame size={16} className="text-[#FFB800]" />
          <span className="text-xs font-semibold text-[#164430]">
            {currentDoc.topics.filter(t => t.status === "completed").length} / {currentDoc.topics.length} Stops Completed
          </span>
        </div>
      </div>

      {/* Visual Journey Road (Duolingo-inspired path with winding connectors) */}
      <div className="relative py-4 max-w-xl mx-auto flex flex-col items-center">
        {/* Curving decorative line behind nodes */}
        <div className="absolute top-8 bottom-8 w-2 bg-[#EAE3D6] rounded-full -z-0" />

        <div className="w-full space-y-10 z-10">
          {currentDoc.topics.map((topic, index) => {
            const isCompleted = topic.status === "completed";
            const isActive = activeTopic?.id === topic.id;
            const isNext = !isCompleted && !isActive;

            // Alternate slight left/right offsets for winding path effect
            const offsetClasses = [
              "sm:translate-x-0",
              "sm:translate-x-12",
              "sm:-translate-x-12",
              "sm:translate-x-8",
              "sm:-translate-x-8",
            ][index % 5];

            return (
              <div
                key={topic.id}
                className={`flex flex-col items-center transition-all ${offsetClasses}`}
              >
                {/* Node Button */}
                <button
                  onClick={() => handleTopicClick(topic)}
                  className={`group relative flex items-center justify-center rounded-md transition-all cursor-pointer ${
                    isActive
                      ? "w-20 h-20 bg-[#58CC02] text-white shadow-fun scale-110 ring-4 ring-[#C2EEC9] ring-offset-2 animate-bounce-short"
                      : isCompleted
                      ? "w-16 h-16 bg-[#1D5C42] text-white shadow-fun hover:scale-105"
                      : "w-16 h-16 bg-[#F4F6F5] text-[#4F5B51] border-2 border-[#D8D0C2] hover:border-[#1D5C42] hover:scale-105"
                  }`}
                  aria-label={`Learning stop ${topic.chapterNumber}.${topic.topicNumber}: ${topic.title}`}
                >
                  {isCompleted ? (
                    <Check size={26} strokeWidth={3} className="text-[#84EAA6]" />
                  ) : isActive ? (
                    <Play size={28} className="fill-white translate-x-0.5" />
                  ) : (
                    <Star size={22} className="text-[#FFC837] fill-[#FFC837]/30" />
                  )}

                  {/* Little crown or sparkle on active */}
                  {isActive && (
                    <span className="absolute -top-3 -right-2 bg-[#FFC837] text-[#342400] text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-none">
                      HERE
                    </span>
                  )}
                </button>

                {/* Topic card badge under the node */}
                <div
                  onClick={() => handleTopicClick(topic)}
                  className={`mt-3 px-4 py-2.5 rounded-md text-center max-w-xs cursor-pointer border transition-all ${
                    isActive
                      ? "bg-[#F4F9F6] border-[#1D5C42] shadow-none"
                      : isCompleted
                      ? "bg-white border-[#D6EAD9]"
                      : "bg-[#F4F6F5] border-[#E8E1D2] hover:border-[#C5BDAF]"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#79877C]">
                    <span>Stop {topic.chapterNumber}.{topic.topicNumber}</span>
                    <span>·</span>
                    <span className="flex items-center gap-0.5">
                      <Clock size={11} /> {topic.estimatedMinutes}m
                    </span>
                  </div>
                  <h4 className={`text-xs font-semibold mt-0.5 line-clamp-1 ${isActive ? "text-[#164430]" : "text-[#2B3830]"}`}>
                    {topic.title}
                  </h4>
                  <p className="text-[11px] text-[#69776E] line-clamp-1 mt-0.5 font-medium">
                    {topic.summary}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Motivational Bottom Milestone */}
      <div className="p-4 rounded-md bg-[#FFF9EA] border border-[#FFE7A8] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-[#FFC837] text-[#3A2600] flex items-center justify-center font-semibold">
            <Award size={22} />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#362502]">Free Learning Freedom</h4>
            <p className="text-[11px] text-[#6E551B]">
              All chapters are freely accessible anytime. Skip ahead or revisit topics with no locked gates!
            </p>
          </div>
        </div>

        <Link
          href="/student/learn"
          className="btn-fun btn-fun-sprout text-xs px-4 py-2 shrink-0"
        >
          <span>Jump to Active Stop</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
