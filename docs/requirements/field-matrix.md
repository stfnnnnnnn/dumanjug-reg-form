# Full source field mapping — V4

Source: [22-page blank Google Forms PDF](source-form.pdf). All 54 questions are represented once in `lib/flow.mjs`. PDF required flags preserved in the schema; UI deviations are documented below. All choices are retained; Cebuano display labels are draft translations, English canonical values remain stable except applicant/consent internal identifiers.

| Q | PDF page | UI question | Section | PDF required | Control | Demo treatment |
|---|---|---|---|---|---|---|
| 1 | 1 | Who is filling out this form? | Getting started | Yes | radio | Source question retained |
| 2 | 2 | Your full name | Representative details | Yes | text | Representative only |
| 3 | 2 | Your relationship to the PWD | Representative details | Yes | select | Representative only |
| 4 | 2 | Your mobile number | Representative details | Yes | tel | Representative only; none allowed |
| 5 | 2 | Alternative contact number | Representative details | Yes | tel | Optional alternate contact (proposed) |
| 6 | 2 | Email address | Representative details | Yes | email | Optional email (proposed) |
| 7 | 3 | Complete address | Representative details | Yes | textarea | Representative only |
| 8 | 3 | Last name | PWD member profile | Yes | text | Source question retained |
| 9 | 3 | First name | PWD member profile | Yes | text | Source question retained |
| 10 | 3 | Middle name | PWD member profile | No | text | Source question retained |
| 11 | 4 | Suffix | PWD member profile | Yes | select | Source question retained |
| 12 | 4 | Sex | PWD member profile | Yes | radio | Source question retained |
| 13 | 4 | Date of birth | PWD member profile | Yes | date | Source question retained |
| 14 | 5 | Civil status | PWD member profile | Yes | select | Source question retained |
| 15 | 5 | Citizenship | PWD member profile | Yes | radio | Other opens free text |
| 16 | 5 | PWD member’s mobile number | Contact details | Yes | tel | Explicit none option |
| 17 | 5 | Alternative contact number | Contact details | Yes | tel | Optional alternate contact; blank accepted |
| 18 | 6 | Email address | Contact details | Yes | email | Optional email (proposed) |
| 19 | 6 | Residential address | Home address | Yes | textarea | Source question retained |
| 20 | 7–8 | Barangay | Home address | Yes | select | Source question retained |
| 21 | 9 | Do you have a valid PWD ID? | Disability information | Yes | radio | Source question retained |
| 22 | 9 | Disability classification | Disability information | Yes | radio | Source question retained |
| 23 | 9 | Type of disability | Disability information | Yes | multi | Other opens free text |
| 24 | 10 | Cause of disability | Disability information | Yes | select | Source question retained |
| 25 | 10 | Functional limitations | Daily life & assistive devices | Yes | multi | Other opens free text |
| 26 | 11 | Assistive devices used | Daily life & assistive devices | Yes | multi | Other opens free text |
| 27 | 12 | Highest educational attainment | Education | Yes | select | Source question retained |
| 28 | 12 | Currently studying? | Education | Yes | radio | Source question retained |
| 29 | 13 | School / institution | Education | Yes | text | Only if Q28 is Yes; explicit none remains available |
| 30 | 13 | Employment status | Work & household income | Yes | select | Source question retained |
| 31 | 13 | Occupation | Work & household income | Yes | text | Optional; hidden until Q30 answered and when Unemployed or Retired (proposed) |
| 32 | 14 | Employer / business name | Work & household income | Yes | text | Optional; hidden until Q30 answered and when Unemployed or Retired (proposed) |
| 33 | 14 | Monthly household income | Work & household income | Yes | select | Source question retained |
| 34 | 14 | Skills, talents, licenses or certifications | Skills & livelihood | Yes | textarea | Optional; blank accepted in place of none (proposed) |
| 35 | 15 | Livelihood interests | Skills & livelihood | Yes | multi | Other opens free text |
| 36 | 15 | Interested in livelihood training? | Skills & livelihood | Yes | radio | Source question retained |
| 37 | 16 | Regularly undergo therapy? | Health & support | Yes | radio | Source question retained |
| 38 | 16 | If yes, type of therapy | Health & support | No | radio | Only if Q37 is Yes; optional |
| 39 | 17 | Areas of interest (health and support) | Health & support | Yes | multi | Other opens free text |
| 40 | 17 | Do you require a caregiver? | Health & support | Yes | radio | Source question retained |
| 41 | 17 | Do you need help with daily activities? | Health & support | Yes | radio | Source question retained |
| 42 | 18 | Current priority needs | Priority needs | Yes | multi | Other opens free text |
| 43 | 18 | Emergency contact’s full name | Emergency contact | Yes | text | Source question retained |
| 44 | 19 | Relationship to the PWD | Emergency contact | Yes | select | Source question retained |
| 45 | 19 | Mobile number | Emergency contact | Yes | tel | Source question retained |
| 46 | 19 | Alternative contact number | Emergency contact | Yes | tel | Optional alternate contact; blank accepted |
| 47 | 19 | Complete address | Emergency contact | Yes | textarea | Source question retained |
| 48 | 20 | Are you a member of a PWD association? | Federation participation | Yes | radio | Source question retained |
| 49 | 20 | Name of PWD association | Federation participation | Yes | text | Only if Q48 is Yes; explicit none remains available |
| 50 | 20 | Interested in volunteering? | Federation participation | Yes | radio | Source question retained |
| 51 | 20 | Interested in serving as a barangay or federation officer? | Federation participation | Yes | radio | Source question retained |
| 52 | 21 | Areas of interest (federation participation) | Federation participation | Yes | multi | Other opens free text |
| 53 | 21 | Additional comments, needs or suggestions | Federation participation | Yes | textarea | Optional; blank accepted in place of none (proposed) |
| 54 | 22 | Consent and declaration | Consent & declaration | Yes | radio | Agree required to complete demo; decline stops completion |

## Decisions requiring stakeholder confirmation
- Email (Q6/Q18) optional in demo; PDF uses required field with “none” alternative.
- Q4/Q16 allow explicit no-number in demo; PDF does not expressly permit this for these fields. Shared phone numbers allowed; emergency contact primary mobile Q45 remains required. Q17/Q46 permit none per PDF; Q5/Q17/Q46 are optional in V4.
- Q38 displayed if Q37 Yes; optional as printed. Q29/Q49 only appear when their parent question is Yes. Q31/Q32 hide for Unemployed/Retired; remain optional for other statuses (including students and homemakers who may also work). Q34/Q53 accept blank. All adaptations require stakeholder confirmation for production; no official source question was deleted.
- For multi-select questions with Other but no None, the demo suggests entering none in Other when no option applies. Q26 None exclusive.
- Q39 and Q52 remain distinct even though source labels/options overlap.
- Q54 uses the original English declaration and preliminary Cebuano translation; no real consent is collected.
- Review is a separate UX step, not a source question. No PWD ID number, document upload or municipal API invented. Unified registration form still unavailable.
