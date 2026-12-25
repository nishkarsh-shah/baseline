# WHOOP add-on

Reads sleep, recovery, HRV and resting heart rate from your own WHOOP account, through a small script on your Mac.

It is here because that is the band I wear, and it doubles as an [example for other devices](../../../../docs/how-it-works.md#adding-a-sleep-source). The standard app does not load it.

**Set it up:** use the WHOOP prompt on the Customize page, or in [docs/prompts.md](../../../../docs/prompts.md).

**What it can access**

- The page needs full access to the Mac to run the script. The standard app asks for none, so add this only if you are fine with that.
- The page compares the script with a fingerprint in the code and runs exactly the text it checked, so a swapped file is refused.
- The login stays in the Mac's Keychain. The script sends it only to WHOOP and follows no redirects.

**Not tested yet:** this is a renamed copy of the one I use, and it hasn't been run against a real account in this form.
