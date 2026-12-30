"use client"; // 2FA: this component runs in the browser

import { useState, type FormEvent } from "react"; // 2FA: React state and form type
import { useTranslations } from "next-intl"; // 2FA: translated texts
import { Button } from "@/components/ui/button"; // 2FA: shared button
import { Input } from "@/components/ui/input"; // 2FA: shared input
import { Label } from "@/components/ui/label"; // 2FA: shared label
import { // 2FA: start of the import list
  disableTwoFactor, // 2FA: call that turns 2FA off
  enableTwoFactor, // 2FA: call that turns 2FA on
  setupTwoFactor, // 2FA: call that sends the first code
} from "@/lib/api/twoFactor"; // 2FA: file with the 2FA calls

interface TwoFactorSettingsProps { // 2FA: values given by the settings page
  accessToken: string | null; // 2FA: token of the user, or null
  enabled: boolean; // 2FA: true when 2FA is on
  onChange: (enabled: boolean) => void; // 2FA: tells the page about a change
} // 2FA: end of this block

export default function TwoFactorSettings({ // 2FA: 2FA section component
  accessToken, // 2FA: token of the user
  enabled, // 2FA: current 2FA status
  onChange, // 2FA: function to call after a change
}: TwoFactorSettingsProps) { // 2FA: type of the values above
  const t = useTranslations("TwoFactorSettings"); // 2FA: texts of this section
  const [step, setStep] = useState<"idle" | "code" | "password">("idle"); // 2FA: which form is visible
  const [value, setValue] = useState(""); // 2FA: text typed by the user
  const [error, setError] = useState(""); // 2FA: error message to show
  const [isSubmitting, setIsSubmitting] = useState(false); // 2FA: true while a request is running

  function goTo(nextStep: "idle" | "code" | "password") { // 2FA: change the visible form
    setStep(nextStep); // 2FA: show the new form
    setValue(""); // 2FA: empty the input
    setError(""); // 2FA: remove the old error
  } // 2FA: end of this block

  async function run(action: () => Promise<void>) { // 2FA: run a request and handle its errors
    setError(""); // 2FA: remove the old error
    setIsSubmitting(true); // 2FA: disable the buttons

    try { // 2FA: try the action
      await action(); // 2FA: wait for the action
    } catch (caught) { // 2FA: the action failed
      setError( // 2FA: show the error
        caught instanceof Error && caught.message ? caught.message : t("error"), // 2FA: use the backend message, or a default text
      ); // 2FA: end of this block
    } finally { // 2FA: always do this at the end
      setIsSubmitting(false); // 2FA: enable the buttons again
    } // 2FA: end of this block
  } // 2FA: end of this block

  function startEnable() { // 2FA: click on Turn on
    void run(async () => { // 2FA: run it with error handling
      await setupTwoFactor(accessToken); // 2FA: ask the backend to email a code
      goTo("code"); // 2FA: show the code form
    }); // 2FA: end of this block
  } // 2FA: end of this block

  function handleSubmit(event: FormEvent<HTMLFormElement>) { // 2FA: click on Confirm
    event.preventDefault(); // 2FA: do not reload the page

    void run(async () => { // 2FA: run it with error handling
      if (step === "code") { // 2FA: we are turning 2FA on
        await enableTwoFactor(accessToken, value); // 2FA: send the code to the backend
        onChange(true); // 2FA: tell the page that 2FA is on
      } else { // 2FA: the other case
        await disableTwoFactor(accessToken, value); // 2FA: send the password to the backend
        onChange(false); // 2FA: tell the page that 2FA is off
      } // 2FA: end of this block

      goTo("idle"); // 2FA: hide the form
    }); // 2FA: end of this block
  } // 2FA: end of this block

  return ( // 2FA: return the result
    <section className="mt-8 space-y-4 rounded-xl border border-[#DAE0E8] p-4">{/* 2FA: box around the 2FA section */}
      <div className="flex flex-wrap items-center justify-between gap-4">{/* 2FA: title on one side, button on the other */}
        <div>{/* 2FA: group of texts */}
          <h2 className="font-bold">{t("title")}</h2>{/* 2FA: title */}
          <p className="text-sm text-gray-600">{t("description")}</p>{/* 2FA: short explanation */}
          <p // 2FA: line with the status
            role="status" // 2FA: screen readers announce the status
            className={`mt-1 text-sm font-semibold ${ // 2FA: style of the status
              enabled ? "text-green-700" : "text-gray-600" // 2FA: green when on, gray when off
            }`} // 2FA: end of the style
          >{/* 2FA: end of this tag */}
            {enabled ? t("enabled") : t("disabled")}{/* 2FA: show On or Off */}
          </p>{/* 2FA: end of the text */}
        </div>{/* 2FA: end of the group */}

        {step === "idle" && ( // 2FA: show the button when no form is open
          <Button // 2FA: button
            type="button" // 2FA: normal button, it does not send the form
            disabled={isSubmitting} // 2FA: blocked while a request is running
            onClick={enabled ? () => goTo("password") : startEnable} // 2FA: ask the password to turn off, or send a code to turn on
            className={ // 2FA: style of the button
              enabled // 2FA: depends on the status
                ? "bg-[#f5102b] text-white hover:bg-[#e40f0f]" // 2FA: red to turn off
                : "bg-[#0055FF] text-white hover:bg-[#0044CC]" // 2FA: blue to turn on
            } // 2FA: end of this block
          >{/* 2FA: end of this tag */}
            {isSubmitting ? t("sending") : enabled ? t("disable") : t("enable")}{/* 2FA: text of the button */}
          </Button> // 2FA: end of the button
        )}{/* 2FA: end of this block */}
      </div>{/* 2FA: end of the group */}

      {step !== "idle" && ( // 2FA: show the form when one is open
        <form onSubmit={handleSubmit} className="space-y-3">{/* 2FA: form for the code or the password */}
          <Label htmlFor="twoFactorValue" className="font-bold">{/* 2FA: label of the input */}
            {step === "code" ? t("codeLabel") : t("passwordLabel")}{/* 2FA: label for the code or for the password */}
          </Label>{/* 2FA: end of the label */}

          {step === "code" ? ( // 2FA: choose the input to show
            <Input // 2FA: input
              key="code" // 2FA: React uses it to separate the two inputs
              id="twoFactorValue" // 2FA: id used by the label
              type="text" // 2FA: text input
              inputMode="numeric" // 2FA: number keyboard on phones
              autoComplete="one-time-code" // 2FA: the phone can suggest the code
              pattern="[0-9]{6}" // 2FA: exactly 6 digits
              maxLength={6} // 2FA: 6 characters maximum
              required // 2FA: cannot be empty
              value={value} // 2FA: value typed by the user
              onChange={(event) => // 2FA: when the user types
                setValue(event.target.value.replace(/\D/g, "").slice(0, 6)) // 2FA: keep only 6 digits
              } // 2FA: end of this block
              className="border-[#DAE0E8] bg-[#F3F5F9] py-5" // 2FA: style of the input
            /> // 2FA: end of this tag
          ) : ( // 2FA: other case: the password input
            <Input // 2FA: input
              key="password" // 2FA: React uses it to separate the two inputs
              id="twoFactorValue" // 2FA: id used by the label
              type="password" // 2FA: hide the password
              autoComplete="current-password" // 2FA: the browser can fill the password
              maxLength={40} // 2FA: same maximum as the login
              required // 2FA: cannot be empty
              value={value} // 2FA: value typed by the user
              onChange={(event) => setValue(event.target.value)} // 2FA: save what the user types
              className="border-[#DAE0E8] bg-[#F3F5F9] py-5" // 2FA: style of the input
            /> // 2FA: end of this tag
          )}{/* 2FA: end of this block */}

          <div className="flex gap-2">{/* 2FA: buttons side by side */}
            <Button // 2FA: button
              type="submit" // 2FA: this button sends the form
              disabled={isSubmitting} // 2FA: blocked while a request is running
              className="bg-[#0055FF] text-white hover:bg-[#0044CC]" // 2FA: blue button
            >{/* 2FA: end of this tag */}
              {t("confirm")}{/* 2FA: text of the confirm button */}
            </Button>{/* 2FA: end of the button */}
            <Button // 2FA: button
              type="button" // 2FA: normal button, it does not send the form
              variant="outline" // 2FA: white button
              disabled={isSubmitting} // 2FA: blocked while a request is running
              onClick={() => goTo("idle")} // 2FA: close the form
            >{/* 2FA: end of this tag */}
              {t("cancel")}{/* 2FA: text of the cancel button */}
            </Button>{/* 2FA: end of the button */}
          </div>{/* 2FA: end of the group */}
        </form> // 2FA: end of the form
      )}{/* 2FA: end of this block */}

      {error && ( // 2FA: only show this when there is an error
        <p role="alert" className="text-sm text-red-600">{/* 2FA: red error text */}
          {error}{/* 2FA: the error message */}
        </p> // 2FA: end of the text
      )}{/* 2FA: end of this block */}
    </section> // 2FA: end of the 2FA section
  ); // 2FA: end of this block
} // 2FA: end of this block
