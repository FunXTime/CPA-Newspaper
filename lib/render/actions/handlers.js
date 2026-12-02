import { showPopup } from "@/components/Popup";

export const handlers = {
  link({ url }) {
    window.open(url, "_blank", "noopener,noreferrer");
  },

  nextPage(_action, { navigate, page }) {
    navigate?.(page.page + 1);
  },

  page({ target }, { navigate }) {
    navigate?.(target);
  },

  saveInput({ keys }, { saveInput }) {
    saveInput?.(keys);
  },

  popup({ tone, message }) {
    showPopup({ tone, message });
  },

  inputPopup({ tone, key, message }, { submitValues }) {
    showPopup({
      tone,
      message,
      input: { placeholder: "Write something here!" },
      buttons: [
        {
          label: "Submit",
          requiresInput: true,
          onClick: (value) => submitValues?.({ [key]: value })
        },
        {
          label: "Cancel"
        }
      ]
    });
  }
};
