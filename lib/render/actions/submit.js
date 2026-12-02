"use client";

import { showPopup } from "@/components/Popup";
import { submitInputs } from "@/lib/supabase/functions";

export async function submitResponses({ issue, page, values }) {
  if (Object.keys(values).length === 0) return false;

  if (Object.values(values).every((value) => value.trim() === "")) {
    showPopup({
      message: "You need to fill in something before you submit!",
      tone: "orange"
    });
    return false;
  }

  const result = await submitInputs(issue, page, values);
  if (result.ok) {
    showPopup({
      message: "Your response has been submitted!",
      tone: "blue"
    });
    return true;
  }

  showPopup({
    message: result.error === "This issue is closed."
      ? "Oops! This issue is closed. You can answer in the next issue!"
      : "Oops! Your answer could not be sent; please try again.",
    tone: "orange"
  });
  return false;
}
