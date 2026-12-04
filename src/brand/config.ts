import raw from "@/data/brands.json";
import type { BrandConfig, BrandTheme } from "@/brand/types";

const voices = new Map(raw.brands.map((voice) => [voice.id, voice]));

function withVoice(id: string, theme: BrandTheme): BrandConfig {
  const voice = voices.get(id);
  if (!voice) {
    throw new Error(`Missing brand voice for "${id}". Add it to brands.json.`);
  }
  return { ...voice, ...theme };
}

export const brands: BrandConfig[] = [
  withVoice("maple", {
    shortName: "Maple",
    layout: "guided-summary",
    typeface: "serif",
    copy: {
      introTitle: "What can we help you with?",
      introBody: "Tell us what is going on, in your own time. We will help you find the right person.",
      symptomStartTitle: "Start with how you feel",
      symptomStartDetail: "Choose where it hurts, then what is happening.",
      specialtyStartTitle: "I know the department",
      specialtyStartDetail: "Go straight to the people who look after that.",
      someoneElseTitle: "This visit is for someone else",
      someoneElseDetail: "Add their age if you know it. We will only show clinicians who can see them.",
      areaHeading: "Where does it hurt?",
      areaHint: "Choose the part of the body.",
      symptomHeading: "What is happening?",
      specialtyHeading: "Choose a department",
      departmentHeading: "Which team should see you?",
      scheduleTitle: "Who would you like to see?",
      scheduleBody: "Choose a clinician, then a time that suits you.",
      cliniciansHeading: "Clinicians who can help",
      summaryTitle: "Your visit",
      summaryBody: "This stays beside you while you decide.",
      bookedTitle: "You are booked",
      bookedBody: "Take a moment to get ready, and see how to find the clinic.",
      prepHeading: "Before you come in",
      accessHeading: "Finding the clinic",
      seeClinicians: "See who can help",
      chooseTime: "Choose a time",
      connectionRetry:
        "We couldn't complete your booking just now due to a brief connection issue. Your details are still saved — please try again.",
    },
  }),
  withVoice("pulse", {
    shortName: "Pulse",
    layout: "inline-slots",
    typeface: "sans",
    copy: {
      introTitle: "What needs a look?",
      introBody: "Start from a symptom, or jump straight to a specialty. A few taps and you are booked.",
      symptomStartTitle: "From a symptom",
      symptomStartDetail: "Body area first, then what is going on.",
      specialtyStartTitle: "I know the specialty",
      specialtyStartDetail: "Skip ahead to the right people.",
      someoneElseTitle: "Booking for someone else",
      someoneElseDetail: "Add their age and we will only show people who can see them.",
      areaHeading: "Body area",
      areaHint: "Tap where it is.",
      symptomHeading: "What is it?",
      specialtyHeading: "Specialty",
      departmentHeading: "Which specialty?",
      scheduleTitle: "Grab a time",
      scheduleBody: "Next open times sit on each card. Tap one to book it.",
      cliniciansHeading: "Who is free",
      summaryTitle: "Your visit",
      summaryBody: "Kept here while you book.",
      bookedTitle: "You are in",
      bookedBody: "Tick off the prep and check how to get there.",
      prepHeading: "Before you go",
      accessHeading: "Getting there",
      seeClinicians: "See times",
      chooseTime: "Pick a time",
      connectionRetry: "Connection hiccup — your details are still saved. Tap below to try again.",
    },
  }),
];

for (const voice of raw.brands) {
  if (!brands.some((brand) => brand.id === voice.id)) {
    throw new Error(`Missing brand config for "${voice.id}".`);
  }
}

export function getBrand(id: string): BrandConfig | undefined {
  return brands.find((brand) => brand.id === id);
}
