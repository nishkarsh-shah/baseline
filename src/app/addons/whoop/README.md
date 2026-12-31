# WHOOP add-on

Reads sleep, recovery, HRV and resting heart rate from your own WHOOP account, through a small script on your Mac.

The syncing itself is in [sync.js](../sync.js), which every device shares. This add-on is the [example for other devices](../../../../docs/how-it-works.md#adding-a-sleep-source). The standard app does not load it.

**Set it up:** turn on Sleep and recovery in Settings and pick WHOOP, or in [docs/prompts.md](../../../../docs/prompts.md).

**Update it:** put the new whoop.py in the same folder first, with the same permissions (400), then update the app. The app runs only the version it was released with.

**What it can access**

- The page needs full access to the Mac to run the script. The standard app asks for none, so add this only if you are fine with that.
- The page compares the script with a fingerprint in the code and runs exactly the text it checked, so a swapped file is refused.
- The login stays in the Mac's Keychain. The script sends it only to WHOOP and follows no redirects.

**Not tested yet:** it hasn't been run against a real account in this form.
