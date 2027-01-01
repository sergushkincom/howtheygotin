# Okta support files, a saved service-account password, and stolen session tokens

How a threat actor got into Okta’s customer support system in 2023, according to Okta’s own root-cause note, and what that access made possible.

## What happened

- According to Okta, a threat actor accessed customer support files tied to 134 customers between 28 September and 17 October 2023.
  - Quote: "from September 28, 2023 to October 17, 2023, a threat actor gained unauthorized access to files inside Okta’s customer support system associated with 134 Okta customers, or less than 1% of Okta customers."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, some of those files were HAR archives that contained session tokens usable for session hijacking.
  - Quote: "Some of these files were HAR files that contained session tokens which could in turn be used for session hijacking attacks."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, the actor used those tokens to hijack legitimate sessions of 5 customers.
  - Quote: "The threat actor was able to use these session tokens to hijack the legitimate Okta sessions of 5 customers, 3 of whom have shared their own response to this event."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to 1Password, the company detected suspicious activity on the Okta instance it uses for employee-facing apps, and later tied that activity to Okta’s support-system incident.
  - Quote: "On September 29, we detected suspicious activity on our Okta instance that we use to manage our employee-facing apps."
  - according to 1Password: https://1password.com/blog/okta-incident

## Entry point

- According to Okta, the support-system access used a service account whose credentials were stored in that same system.
  - Quote: "The unauthorized access to Okta’s customer support system leveraged a service account stored in the system itself."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta’s earlier advisory, the activity used a stolen credential to reach the support case management system.
  - Quote: "Okta Security has identified adversarial activity that leveraged access to a stolen credential to access Okta's support case management system."
  - according to Okta: https://sec.okta.com/articles/2023/10/tracking-unauthorized-access-oktas-support-system/

## Root cause

- According to Okta, an employee signed in to a personal Google profile in Chrome on an Okta-managed laptop.
  - Quote: "Okta Security identified that an employee had signed-in to their personal Google profile on the Chrome browser of their Okta-managed laptop."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, the service-account username and password had been saved into that personal Google account.
  - Quote: "The username and password of the service account had been saved into the employee’s personal Google account."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, the most likely exposure path was compromise of the employee’s personal Google account or personal device.
  - Quote: "The most likely avenue for exposure of this credential is the compromise of the employee’s personal Google account or personal device."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

## What made it worse

- According to Okta, the service account could view and update customer support cases.
  - Quote: "This service account was granted permissions to view and update customer support cases."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, HAR files can carry cookies and session tokens that let someone impersonate a valid user.
  - Quote: "HAR files can also contain sensitive data, including cookies and session tokens, that malicious actors can use to impersonate valid users."
  - according to Okta: https://sec.okta.com/articles/2023/10/tracking-unauthorized-access-oktas-support-system/

- According to Okta, investigators missed the downloads for 14 days because opening a case attachment and opening the Files tab produced different log events.
  - Quote: "For a period of 14 days, while actively investigating, Okta did not identify suspicious downloads in our logs."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, the actor used the Files tab, which generated a different log event than viewing a file from a support case.
  - Quote: "If a user instead navigates directly to the Files tab in the customer support system, as the threat actor did in this attack, they will instead generate an entirely different log event with a different record ID."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

## What fixed it

- According to Okta, the compromised service account was disabled.
  - Quote: "Okta has disabled the service account in the customer support system."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, Chrome Enterprise was configured so a personal Google profile could not sign in on Okta-managed laptops.
  - Quote: "Okta has implemented a specific configuration option within Chrome Enterprise that prevents sign-in to Chrome on their Okta-managed laptop using a personal Google profile."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, extra detection and monitoring rules were added for the customer support system.
  - Quote: "Okta has deployed additional detection and monitoring rules for the customer support system."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

- According to Okta, administrator session tokens can now be bound to network location so a network change forces re-authentication.
  - Quote: "Okta has released session token binding based on network location as a product enhancement to combat the threat of session token theft against Okta administrators."
  - according to Okta: https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/

## Lessons

- According to Okta, customers should sanitize credentials and cookies or session tokens in a HAR file before sharing it.
  - Quote: "Okta recommends sanitizing all credentials and cookies/session tokens within a HAR file before sharing it."
  - according to Okta: https://sec.okta.com/articles/2023/10/tracking-unauthorized-access-oktas-support-system/

- According to Okta, the support case system is separate from the production Okta service, which Okta said was not impacted.
  - Quote: "the Okta support case management system is separate from the production Okta service, which is fully operational and has not been impacted."
  - according to Okta: https://sec.okta.com/articles/2023/10/tracking-unauthorized-access-oktas-support-system/

- According to 1Password, no 1Password user data was accessed in the activity it investigated.
  - Quote: "no 1Password user data was accessed."
  - according to 1Password: https://1password.com/blog/okta-incident
