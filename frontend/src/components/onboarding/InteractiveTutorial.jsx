import React, { useState } from 'react';
import { XMarkIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '@heroicons/react/24/outline';

const InteractiveTutorial = ({ onComplete, isOpen }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Tutorial slides content
  const slides = [
    {
      title: 'Welcome to SecureWealth Twin',
      content: `We don't just secure your account—we understand what you're trying to do.\nOur system detects unusual patterns like round-number transfers, late-night activity, or rushed actions—so you're protected without friction.`,
      icon: 'shield'
    },
    {
      title: 'How We Protect You',
      content: `• Round Numbers: Fraudsters love ₹50,000—not ₹47,892. We flag unusual round amounts.\n• Night Owl Activity: Transfers at 2 AM? We check if that's normal for you.\n• OTP Distress: Entered OTP in under 2 seconds? Might mean you're being rushed.`,
      icon: 'eye'
    },
    {
      title: 'You are in Control',
      content: `If something feels off:\n• Tap "Pause Transaction"—we'll hold it for 10 minutes.\n• Use "One-Tap Call" to reach our security team instantly.\nNo judgment. Just safety.`,
      icon: 'hand'
    },
    {
      title: 'Urgent Needs? We Get It.',
      content: `Need to liquidate funds fast?\nUse Fast-Track Verification (biometric auth) to skip cooling periods.\nSecurity shouldn't block real life.`,
      icon: 'bolt'
    }
  ];

  const goToNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      handleClose();
    }
  };

  const goToPrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleClose = () => {
    onComplete();
  };

  if (!isOpen) return null;

  const current = slides[currentSlide];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />
      
      {/* Modal Panel */}
      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div 
          className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutorial-headline"
        >
          {/* Close Button */}
          <div className="absolute right-4 top-4">
            <button
              type="button"
              className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none"
              onClick={handleClose}
            >
              <span className="sr-only">Close tutorial</span>
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="bg-white px-6 pb-6 pt-10 sm:px-8 sm:pb-8">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                <h3 
                  className="text-lg font-semibold leading-6 text-gray-900"
                  id="tutorial-headline"
                >
                  {current.title}
                </h3>
                
                <div className="mt-4">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                    {current.content}
                  </pre>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="mt-6 flex items-center justify-between">
              <div className="flex space-x-2">
                {slides.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 w-2 rounded-full ${
                      index === currentSlide ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                    onClick={() => setCurrentSlide(index)}
                    role="button"
                    tabIndex={0}
                  />
                ))}
              </div>
              
              <div className="flex space-x-3">
                {currentSlide > 0 && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                    onClick={goToPrev}
                  >
                    <ArrowLeftIcon className="-ml-0.5 h-5 w-5" aria-hidden="true" />
                    Back
                  </button>
                )}
                
                <button
                  type="button"
                  className="inline-flex items-center gap-x-1.5 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  onClick={goToNext}
                >
                  {currentSlide === slides.length - 1 ? (
                    <>
                      Got It!
                      <CheckIcon className="-mr-0.5 h-5 w-5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRightIcon className="-mr-0.5 h-5 w-5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveTutorial;