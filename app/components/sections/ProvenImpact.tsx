import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function ProvenImpact() {
  return (
    <section className="px-6 ">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center bg-[#2E5C8A] rounded-3xl overflow-hidden shadow-elevated">
        {/* Left Image */}
        <div className="relative h-full min-h-[400px] md:min-h-[500px]">
          <Image
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=85"
            alt="Consulting meeting with team discussing strategy"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
          {/* Gradient overlay for better text contrast */}
          <div className="absolute inset-0 bg-linear-to-r from-primary/20 to-transparent md:hidden" />
        </div>

        {/* Right Content */}
        <div className="p-8 md:p-10 lg:p-12 text-white">
          <div className="inline-block px-4 py-1.5 rounded-full bg-white/20 text-white text-sm font-medium mb-4">
            EXPERIENCE & CAPABILITIES
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white mb-4">
            Advisory Experience
          </h2>

          <p className="text-white/80 mb-3 text-lg leading-relaxed">
            With extensive consulting and commercial advisory experience, I
            combine market intelligence, strategic expertise and industry
            insights to help organisations identify opportunities, evaluate
            business viability and develop actionable growth strategies.
          </p>

          <ul className="space-y-5 mb-10">
            <li className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-semibold text-white text-lg">
                  18+ years
                </span>
                <span className="text-white/90">
                  {" "}
                  of strategy, research and advisory experience
                </span>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-semibold text-white text-lg">
                  250+ engagements
                </span>
                <span className="text-white/90">
                  {" "}
                  across diverse business and consulting requirements
                </span>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-semibold text-white text-lg">
                  15+ industry sectors
                </span>
                <span className="text-white/90">
                  {" "}
                  spanning industrial, automotive, healthcare, technology,
                  energy and consumer markets
                </span>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-semibold text-white text-lg">
                  25+ countries
                </span>
                <span className="text-white/90">
                  {" "}
                  covered through domestic and international engagements
                </span>
              </div>
            </li>
          </ul>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/portfolio"
              className="inline-flex items-center justify-center bg-white text-primary px-4 py-2 rounded-xl font-semibold hover:border hover:bg-primary hover:text-white transition-all duration-300 hover:shadow-lg text-center"
            >
              Explore My Experience
              <ArrowRight className="ml-2" size={20} />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center border-2 border-white/30 text-white px-4 py-2 rounded-xl font-semibold hover:bg-white/10 transition-all duration-300 text-center"
            >
              Discuss Your Requirements
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
