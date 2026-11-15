import { createServerClient } from "@/lib/supabase/server";

export async function saveInputs(issue, values) {
  const supabase = await createServerClient();
  const rows = Object.entries(values).map(([key, value]) => ({
    issue,
    key,
    value
  }));
  const lastIssue = await getLastIssue();
  if (issueId !== lastIssue) throw new Error(
    "Submissions are only accepted for the latest issue."
  );
  const { error } = await supabase
    .from("submissions")
    .insert({
      issue_id: issueId,
      data: values
    });
  if (error) throw new Error(`Failed to save inputs: ${error.message}`);
  return rows;
}
