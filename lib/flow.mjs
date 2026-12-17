// Source: supplied 22-page Google Forms PDF, questions 1–54. Canonical options remain English.
export const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const normalizePhone=value=>{let v=String(value??'').trim().replace(/[\s()-]/g,'');if(/^\+639\d{9}$/.test(v))v='0'+v.slice(3);return /^09\d{9}$/.test(v)?v:''};
const opts=s=>s.split('|').map(x=>{let [value,ceb]=x.split('~');return {value,en:value,ceb:ceb||value}});
const yes=opts('Yes~Oo|No~Dili');
const relations=opts('Parent~Ginikanan|Spouse~Bana / Asawa|Child~Anak|Sibling~Igsoon|Grandparent~Lolo / Lola|Other Relative~Ubang paryente|Caregiver/Caretaker|Legal Guardian');
const areas=opts('Health~Panglawas|Livelihood~Panginabuhian|Education~Edukasyon|Sports~Sports|Arts and Culture~Sining ug kultura|Disaster Risk Reduction and Response|Advocacy and Awareness|Community Outreach|Environmental Programs~Mga programa sa kalikopan|Youth Programs~Mga programa sa kabatan-onan|Senior PWD Programs|Digital Literacy|Leadership Development|Fundraising|Other~Uban pa');
const barangays=opts('Balaygtiki|Bitoon|Bulak|Bullogan|Calaboon|Camboang|Candabong|Cogon|Cotcoton|Doldol|Ilaya (Poblacion)|Kabalaasnan|Kabatbatan|Kambanog|Kang-actol|Kanghalo|Kanghumaod|Kanguha|Kantangkas|Kanyuko|Kolabtingon|Lawaan|Li-ong|Manlapay|Masa|Matalao|Paculob|Panlaan|Pawa|Poblacion Central|Poblacion Looc|Poblacion Sima|Tangil|Tapon|Tubod-Bitoon|Tubod-Dugoan|Ungcoy');
const Q=(id,step,en,ceb,type='text',extra={})=>({id,step,en,ceb,type,required:true,...extra});
const O=(s)=>({options:opts(s)});
export const questions=[
Q(1,'role','Who is filling out this form?','Kinsa ang nag-answer ani nga form?','radio',{options:[{value:'member',en:'PWD member — applying for myself',ceb:'PWD member — para sa akong kaugalingon'},{value:'caregiver',en:'PWD caregiver / caretaker',ceb:'Caregiver / tig-atiman sa PWD'},{value:'relative',en:'PWD parent / guardian or relative',ceb:'Ginikanan, guardian o paryente sa PWD'}]}),
Q(2,'representative','Your full name','Imong tibuok pangalan','text',{example:'Maria Sample Reyes'}),
Q(3,'representative','Your relationship to the PWD','Unsa imong relasyon sa PWD?','select',{options:relations}),
Q(4,'representative','Your mobile number','Imong cellphone number','tel',{none:true,example:'0912 345 6789'}),
Q(5,'representative','Alternative contact number','Laing contact number','tel',{none:true,optional:true,example:'0912 345 6789'}),
Q(6,'representative','Email address','Email address','email',{optional:true,none:true,example:'sample@example.com'}),
Q(7,'representative','Complete address','Kompletong address','textarea',{example:'Purok Sample, Dumanjug, Cebu'}),
Q(8,'profile','Last name','Apelyido','text',{example:'Reyes'}),Q(9,'profile','First name','Unang pangalan','text',{example:'Alex'}),Q(10,'profile','Middle name','Middle name','text',{required:false,example:'Santos'}),
Q(11,'profile','Suffix','Suffix','select',O('None~Wala|Jr.|Sr.|II|III|IV|V|Others~Uban pa')),
Q(12,'profile','Sex','Sekso','radio',O('Male~Lalaki|Female~Babaye|Intersex')),
Q(13,'profile','Date of birth','Petsa sa pagkatawo','date',{example:'1985-01-07'}),
Q(14,'profile','Civil status','Civil status','select',O('Single~Ulitawo / Dalaga|Married~Minyo|Partnered~Naay partner|Widower~Balo|Separated~Bulag|Annulled|Others~Uban pa')),
Q(15,'profile','Citizenship','Citizenship','radio',{...O('Filipino|Other~Uban pa'),other:true}),
Q(16,'contact','PWD member’s mobile number','Cellphone number sa PWD','tel',{none:true,example:'0912 345 6789'}),
Q(17,'contact','Alternative contact number','Laing contact number','tel',{none:true,optional:true,example:'0912 345 6789'}),
Q(18,'contact','Email address','Email address','email',{optional:true,none:true,example:'sample@example.com'}),
Q(19,'address','Residential address','Address sa gipuy-an','textarea',{example:'House no. 12, Purok Sample',hint:['House / lot number, street, purok or sitio.','House / lot no., dalan, purok o sitio.']}),
Q(20,'address','Barangay','Barangay','select',{options:barangays}),
Q(21,'disability','Do you have a valid PWD ID?','Naa kay valid nga PWD ID?','radio',O('Yes~Oo|No~Wala|Application in Process~Giproseso pa ang application')),
Q(22,'disability','Disability classification','Classification sa disability','radio',O('Apparent (Visible)~Makita (Apparent)|Non-apparent (Invisible)~Dili makita (Non-apparent)')),
Q(23,'disability','Type of disability','Matang sa disability','multi',{...O('Physical Disability (Orthopedic)|Visual Disability|Hearing Disability|Speech and Language Disability|Intellectual Disability|Learning Disability|Psychosocial Disability|Autism Spectrum Disorder (ASD)|Chronic Illness|Rare Disease|Cancer|Multiple Disabilities|Other~Uban pa'),other:true}),
Q(24,'disability','Cause of disability','Hinungdan sa disability','select',O('Congenital/Inborn~Sukad pagkatawo|Illness or Disease~Sakit|Injury~Injury|Accident~Aksidente|Age-related~Tungod sa edad|Others~Uban pa')),
Q(25,'daily','Functional limitations','Mga kalisod sa adlaw-adlaw','multi',{...O('Difficulty Walking or Moving~Lisod maglakaw o molihok|Difficulty Seeing~Lisod makakita|Difficulty Hearing~Lisod makadungog|Difficulty Speaking or Communicating~Lisod mosulti o makigkomunikar|Difficulty Learning or Understanding~Lisod makat-on o makasabot|Difficulty Remembering or Concentrating~Lisod mahinumdom o mag-focus|Difficulty with Self-care~Lisod moatiman sa kaugalingon|Difficulty Performing Daily Activities~Lisod mohimo sa adlaw-adlaw nga buluhaton|Other~Uban pa'),other:true}),
Q(26,'daily','Assistive devices used','Mga assistive device nga gigamit','multi',{...O('None~Wala|Wheelchair|Walker|Crutches|Cane|White Cane|Prosthetic Limb|Orthosis/Brace|Hearing Aid|Cochlear Implant|Eyeglasses~Antipara|Low Vision Device|Communication Device|Other~Uban pa'),other:true,exclusiveNone:true}),
Q(27,'education','Highest educational attainment','Pinakataas nga natapos o naabot sa pag-eskwela','select',O("No Formal Education~Walay formal nga edukasyon|Elementary Level|Elementary Graduate|Junior High School Level|Junior High School Graduate|Senior High School Level|Senior High School Graduate|Vocational/Technical|College Level|College Graduate|Master's Level|Master's Degree|Doctorate Level|Doctorate Degree|Others~Uban pa")),
Q(28,'education','Currently studying?','Nag-eskwela pa ba ka karon?','radio',{options:yes}),Q(29,'education','School / institution','Ngalan sa eskwelahan','text',{when:[28,'Yes'],none:true,example:'Sample Learning Center'}),
Q(30,'employment','Employment status','Kahimtang sa trabaho','select',O('Employed (Regular)~Regular nga empleyado|Employed (Contractual)~Contractual nga empleyado|Self-employed|Freelancer|Farmer~Mag-uuma|Fisherfolk~Mangingisda|Student~Estudyante|Homemaker~Nag-atiman sa panimalay|Unemployed~Walay trabaho|Retired~Retirado|Others~Uban pa')),
Q(31,'employment','Occupation','Trabaho','text',{none:true,optional:true,when:[30,['Employed (Regular)','Employed (Contractual)','Self-employed','Freelancer','Farmer','Fisherfolk','Student','Homemaker','Others']],example:'Baker'}),Q(32,'employment','Employer / business name','Ngalan sa employer o negosyo','text',{none:true,optional:true,when:[30,['Employed (Regular)','Employed (Contractual)','Self-employed','Freelancer','Farmer','Fisherfolk','Student','Homemaker','Others']],example:'Sample Bakery'}),
Q(33,'employment','Monthly household income','Bulanang kita sa panimalay','select',O('Below ₱1,000~Ubos sa ₱1,000|₱1,000–₱4,999|₱5,000–₱9,999|₱10,000–₱19,999|₱20,000–₱39,999|₱40,000–₱59,999|₱60,000 and above~₱60,000 pataas|Prefer not to answer~Dili gusto motubag')),
Q(34,'livelihood','Skills, talents, licenses or certifications','Skills, talento, lisensya o certificates','textarea',{none:true,optional:true,example:'Baking, computer skills'}),
Q(35,'livelihood','Livelihood interests','Mga panginabuhian nga interesado ka','multi',{...O('Farming~Pag-uma|Fishing~Pagpangisda|Livestock Raising~Pagbuhi og hayop|Food Processing|Baking|Cooking~Pagluto|Tailoring~Panahi|Handicrafts|Retail Store~Tindahan|Online Selling|Beauty Services|Computer Services|Digital Skills|Tourism|Other~Uban pa'),other:true}),
Q(36,'livelihood','Interested in livelihood training?','Interesado ka sa livelihood training?','radio',{options:yes}),
Q(37,'health','Regularly undergo therapy?','Regular ka ba nga mag-therapy?','radio',{options:yes}),
Q(38,'health','If yes, type of therapy','Kung oo, unsang klase sa therapy?','radio',{...O('Physical Therapy|Occupational Therapy|Speech Therapy|Psychological Therapy|Other~Uban pa'),required:false,other:true,when:[37,'Yes']}),
Q(39,'health','Areas of interest (health and support)','Mga programa nga interesado ka (health ug support)','multi',{options:areas,other:true}),
Q(40,'health','Do you require a caregiver?','Kinahanglan ka og tig-atiman?','radio',{options:yes}),
Q(41,'health','Do you need help with daily activities?','Kinahanglan kag tabang sa adlaw-adlaw nga buluhaton?','radio',{options:yes}),
Q(42,'support','Current priority needs','Mga panginahanglan nimo karon','multi',{...O('Medical Assistance~Tabang medikal|Medicines~Tambal|Hospital Assistance~Tabang sa ospital|Assistive Devices|Physical Therapy|Occupational Therapy|Speech Therapy|Livelihood Assistance~Tabang sa panginabuhian|Employment Assistance~Tabang sa pagpangita og trabaho|Educational Assistance~Tabang sa pag-eskwela|Scholarship|Transportation Assistance~Tabang sa transportasyon|Food Assistance~Tabang sa pagkaon|Skills Training|Financial Assistance~Pinansyal nga tabang|Counseling|Legal Assistance|Home Visitation~Pagbisita sa balay|Other~Uban pa'),other:true}),
Q(43,'emergency','Emergency contact’s full name','Tibuok pangalan sa emergency contact','text',{example:'Jamie Sample Cruz'}),
Q(44,'emergency','Relationship to the PWD','Relasyon sa PWD','select',O('Parent~Ginikanan|Spouse~Bana / Asawa|Child~Anak|Sibling~Igsoon|Grandparent~Lolo / Lola|Relative~Paryente|Caregiver~Tig-atiman|Guardian|Others~Uban pa')),
Q(45,'emergency','Mobile number','Cellphone number','tel',{example:'0912 345 6789'}),Q(46,'emergency','Alternative contact number','Laing contact number','tel',{none:true,optional:true,example:'0912 345 6789'}),Q(47,'emergency','Complete address','Kompletong address','textarea',{example:'Purok Sample, Dumanjug, Cebu'}),
Q(48,'community','Are you a member of a PWD association?','Miyembro na ka sa PWD association?','radio',{options:yes}),Q(49,'community','Name of PWD association','Ngalan sa PWD association','text',{when:[48,'Yes'],none:true,example:'Sample PWD Association'}),
Q(50,'community','Interested in volunteering?','Interesado ka mag-volunteer?','radio',{options:yes}),Q(51,'community','Interested in serving as a barangay or federation officer?','Interesado ka mahimong barangay o federation officer?','radio',{options:yes}),
Q(52,'community','Areas of interest (federation participation)','Mga programa nga interesado ka (federation)','multi',{options:areas,other:true}),Q(53,'community','Additional comments, needs or suggestions','Ubang komento, panginahanglan o sugyot','textarea',{none:true,optional:true,example:'More accessible community activities'}),
Q(54,'consent','Consent and declaration','Pagtugot ug deklarasyon','radio',{options:[{value:'agree',en:'I agree',ceb:'Mouyon ko'},{value:'disagree',en:'I disagree',ceb:'Dili ko mouyon'}]})
];
export const sectionInfo={role:['Getting started','Pagsugod','Choose who is completing the registration.','Pilia kung kinsa ang nag-answer sa registration.'],representative:['Representative details','Impormasyon sa representative','Tell us about the person helping the PWD member.','Ibutang ang impormasyon sa tawo nga nagtabang sa PWD.'],profile:['PWD member profile','Profile sa PWD','Use the member’s details, not the representative’s.','Impormasyon sa PWD member ang ibutang dinhi.'],contact:['Contact details','Contact details','A mobile number is preferred; no Gmail sign-in is needed.','Mas maayo kung naay cellphone number. Dili kinahanglan mag-sign in sa Gmail.'],address:['Home address','Address sa balay','Choose the barangay and enter the residential address.','Pilia ang barangay ug ibutang ang address sa gipuy-an.'],disability:['Disability information','Impormasyon sa disability','Choose the options that apply to the PWD member.','Pilia ang mga tubag nga angay sa PWD member.'],daily:['Daily life & assistive devices','Adlaw-adlaw ug assistive devices','Tell us about daily challenges and devices used.','Ibutang ang mga kalisod ug mga device nga gigamit.'],education:['Education','Edukasyon','Tell us about schooling.','Ibutang ang impormasyon bahin sa pag-eskwela.'],employment:['Work & household income','Trabaho ug kita sa panimalay','Choose the current situation. You can decline the income question.','Pilia ang kahimtang karon. Pwede dili motubag sa kita.'],livelihood:['Skills & livelihood','Skills ug panginabuhian','Tell us what you can do and what you want to learn.','Ibutang imong skills ug unsa imong gustong makat-onan.'],health:['Health & support','Panglawas ug suporta','Tell us about therapy and support in daily life.','Ibutang ang therapy ug tabang nga gikinahanglan.'],support:['Priority needs','Mga panginahanglan','Select the support that matters most right now.','Pilia ang tabang nga labing gikinahanglan karon.'],emergency:['Emergency contact','Emergency contact','Someone the federation may reach in an emergency.','Tawo nga mahimong makontak kung naay emergency.'],community:['Federation participation','Pag-apil sa federation','Tell us how you would like to participate.','Ibutang kung unsa imong gustong apilan.'],review:['Review your answers','Tan-awa imong mga tubag','Check each section and edit anything before continuing.','I-check ang matag section ug usba kung naay sayop.'],consent:['Consent & declaration','Pagtugot ug deklarasyon','Read the declaration before choosing whether to agree.','Basaha ang deklarasyon una ka mopili kung mouyon ka.']};
export const initial=()=>({});
export const activeQuestions=d=>questions.filter(q=>(q.step!=='representative'||['caregiver','relative'].includes(d[1]))&&(!q.when||(Array.isArray(q.when[1])?q.when[1].includes(d[q.when[0]]):d[q.when[0]]===q.when[1])));
// Clear hidden answers instead of retaining irrelevant sensitive information in the draft.
export function pruneInactive(d){const active=new Set(activeQuestions(d).map(q=>q.id));for(const q of questions){const k=q.id+'-other';if(!active.has(q.id)){delete d[q.id];delete d[k];}else if(q.other&&!(Array.isArray(d[q.id])?d[q.id].includes('Other'):d[q.id]==='Other'))delete d[k];}return d;}
export const stepsFor=d=>[...new Set(activeQuestions(d).map(q=>q.step))].flatMap(s=>s==='consent'?['review','consent']:[s]);
export function errorsFor(step,d){const errors={};for(const q of activeQuestions(d).filter(q=>q.step===step)){const v=d[q.id],has=Array.isArray(v)?v.length>0:String(v??'').trim()!=='';if(!has){if(q.required&&!q.optional)errors[q.id]='required';continue;}if(q.id===54&&v!=='agree'){errors[q.id]='consent';continue;}if(q.options){const values=Array.isArray(v)?v:[v];if(values.some(x=>!q.options.some(o=>o.value===x))){errors[q.id]='choice';continue;}if(q.exclusiveNone&&values.includes('None')&&values.length>1)errors[q.id]='choice';if(q.other&&values.includes('Other')&&!String(d[q.id+'-other']??'').trim())errors[q.id+'-other']='other';}
if (q.type === 'date') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);

  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));

    const isValidCalendarDate =
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day;

    if (
      !isValidCalendarDate ||
      v > new Date().toISOString().slice(0, 10) ||
      v < '1900-01-01'
    ) {
      errors[q.id] = 'date';
    }
  } else {
    errors[q.id] = 'date';
  }
}
}
return errors;
}
export function sampleData(role='member'){const d={};for(const q of questions){if(q.id===1)d[1]=role;else if(q.id===54)d[54]='agree';else if(q.id===37||q.id===28||q.id===48)d[q.id]='No';else if(q.optional)d[q.id]='';else if(q.type==='multi')d[q.id]=[q.options[0].value];else if(q.options)d[q.id]=q.options[0].value;else if(q.none)d[q.id]='none';else if(q.type==='tel')d[q.id]='09123456789';else d[q.id]=q.example||'Sample';}d[4]='09123456789';d[16]='09123456789';d[9]='Alex';d[8]='Reyes';return pruneInactive(d);}
