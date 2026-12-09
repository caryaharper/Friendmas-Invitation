import "./InviteForm.css";

import { useState } from "react";

export type GuestNameField = "firstName" | "lastName";
export type GuestRole = "guest" | "invitee";

export interface InviteFormControl {
  firstName: string;
  lastName: string;
  role: GuestRole;
  id: `${string}-${string}-${string}-${string}-${string}`;
}

const generateGuest = (role: GuestRole): InviteFormControl => ({
  firstName: "",
  lastName: "",
  role,
  id: crypto.randomUUID(),
});

export const InviteForm = () => {
  const [formControls, setFormControls] = useState<InviteFormControl[]>([
    generateGuest("invitee"),
  ]);

  const handleControlChange = (
    value: string,
    key: GuestNameField,
    changedIdx: number,
  ) => {
    setFormControls((oldFormControls) =>
      oldFormControls.map((formControl, i) => {
        if (i !== changedIdx) return formControl;
        return {
          ...formControl,
          [key]: value,
        };
      }),
    );
  };

  const handleAddGuest = (): void => {
    setFormControls((formControls) => [
      ...formControls,
      generateGuest("guest"),
    ]);
  };

  const handleRemoveGuest = (): void => {
    setFormControls((formControls) => {
      return formControls.length < 2 ? formControls : formControls.slice(0, -1);
    });
  };

  //backend needs to be setup with a service provider (aws api gateway possibly)
  const handleFormSubmission = async () => {
    console.log(formControls);

    try {
      const res = await fetch("http://localhost:3000/api/send-email", {
        headers: {
          "Content-Type": "application/json"
        },
        method: "POST",
        body: JSON.stringify(formControls)
      });

      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

      setFormControls(() => [generateGuest("invitee")]);
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className='form-container'>
      <h3 className='form-title'>Guest Fill Out</h3>
      <div className='add-guest-button-container'>
        <button className='custom-button add-button' onClick={handleAddGuest}>
          Add Guest
        </button>
        {formControls.length > 1 && (
          <button
            className='custom-button remove-button'
            onClick={handleRemoveGuest}
          >
            Remove Guest
          </button>
        )}
      </div>
      <form className='invite-form flex-col'>
        <div className='inputs-container'>
          {formControls.map(({ firstName, lastName, id }, i) => (
            <div className='controls input-container flex-row' key={`${id}`}>
              <div className='flex-col control'>
                <label htmlFor={`${id}-firstName`} className='control-label'>
                  First Name
                  <input
                    id={`${id}-firstName`}
                    required
                    type='text'
                    name='firstName'
                    value={firstName}
                    onChange={(v) =>
                      handleControlChange(v.currentTarget.value, "firstName", i)
                    }
                  />
                </label>
              </div>

              <div className='flex-col control'>
                <label htmlFor={`${id}-lastName`} className='control-label'>
                  Last Name
                  <input
                    id={`${id}-lastName`}
                    type='text'
                    name='lastName'
                    value={lastName}
                    onChange={(v) =>
                      handleControlChange(v.currentTarget.value, "lastName", i)
                    }
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className='controls flex-row end-buttons'>
          <button
            className='custom-button primary-button'
            type='submit'
            formAction={handleFormSubmission}
          >
            Going!
          </button>

          <button
            className='custom-button'
            type='button'
            aria-description='gag button'
          >
            Unable to go
          </button>
        </div>
      </form>
    </div>
  );
};
