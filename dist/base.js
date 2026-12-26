"use strict";
const $=id=>document.getElementById(id);
const icons={
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5"/>',
 diary:'<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M7 2v5m10-5v5M3 10h18M7.5 14h3m-3 4h6"/>',
 cal:'<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M7 2v5m10-5v5M3 10h18m-13 4h.3m3.6 0h.3m3.6 0h.3M8 18h.3m3.6 0h.3"/>',
 all:'<path d="M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/><path d="M2 10h20"/>',
 sketch:'<path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7"/><path d="m17 3-9 9-1 5 5-1 9-9c2-2-2-6-4-4ZM15 5l4 4"/>',
 settings:'<circle cx="12" cy="12" r="3.3"/><path d="m9.5 3 .5-1h4l.6 2.4 2.3 1.3 2.4-.7 2 3.5-1.7 1.8V13l1.7 2.1-2.1 3.5-2.3-.6-2.4 1.4L14 22h-4l-.6-2.6L7 18l-2.4.6-2-3.5L4.4 13v-2.7L2.7 8.5l2-3.5 2.4.7 2.3-1.3Z"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.2" ry="10"/><path d="M2 12h20"/>',
 am:'<path d="M2 17h20M4 21h16M6 17a6 6 0 0 1 12 0M12 3v4M4 7l2.5 2.5M20 7l-2.5 2.5M1 12l2 1m20-1-2 1"/>',
 pm:'<circle cx="12" cy="12" r="5" fill="currentColor" fill-opacity=".14"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.2 2.2m11.6 11.6L20 20M20 4l-2.2 2.2M6.2 17.8 4 20"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4.5 21v-2a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v2Z"/>',
 hash:'<path d="M10 3 6 21m12-18-4 18M3 9h18M2 15h18"/>',
 plot:'<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="16" y="3" width="5" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/><path d="M8 5h8M5 8v8m3 3h8m3-11v8"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',prev:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',done:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12 3 3 5-6"/>',
 time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
 more:'<path stroke-width="4" d="M12 5h.01M12 12h.01M12 19h.01"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 edit:'<path d="m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1 1-6ZM14 5l5 5"/>',
 remove:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-6 4v7m-4-7v7"/>',
 photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 18 5-5 3 3 5-6 5 6"/>',
 print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3m-12-3h12v7H6Zm11-2h.5"/>',
 line:'<path d="m5 19 14-14"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="4" r="2"/>',
 undo:'<path d="M4 10h11a5 5 0 1 1 0 10h-4M8 5l-5 5 5 5"/>', redo:'<path d="M20 10H9a5 5 0 1 0 0 10h4m3-15 5 5-5 5"/>',
 phone:'<path d="M6 3h3l2 5-3 2q2 4 6 6l2-3 5 2v3q0 4-5 3Q5 18 3 7 2 3 6 3Z"/>',
 note:'<path d="M4 3h16v13l-5 5H4zM8 8h8m-8 4h6m1 9v-5h5"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>'
};
const ic=(name,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
Object.assign(icons,{
 pause:'<path d="M9 5v14M15 5v14"/>',
 play:'<path d="m8 5 12 7-12 7Z"/>',
 home:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>',
 moon:'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>',
 chart:'<path d="M3 3v18h18M7 15v2m5-6v6m5-11v11"/>',
 navigate:'<path d="m21 3-7 18-3.5-7.5L3 10Z"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
});
const copy={
 share:['Share the prototype','ಮಾದರಿ ಹಂಚಿಕೊಳ್ಳಿ'],demoText:['Send this HTML file to try the diary in a browser. It includes only the original sample visits. Your saved entries and edits stay here.','ಡೈರಿಯನ್ನು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪ್ರಯತ್ನಿಸಲು ಈ HTML ಫೈಲ್ ಕಳುಹಿಸಿ. ಇದರಲ್ಲಿ ಮೂಲ ಮಾದರಿ ಭೇಟಿಗಳು ಮಾತ್ರ ಇರುತ್ತವೆ. ನೀವು ಉಳಿಸಿದ ವಿವರಗಳು ಮತ್ತು ಬದಲಾವಣೆಗಳು ಇಲ್ಲಿಯೇ ಇರುತ್ತವೆ.'],sendDemo:['Download demo','ಮಾದರಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'],
 brand:['Prashanth SurveyBook','ಪ್ರಶಾಂತ್ ಸರ್ವೆಬುಕ್'], ownerName:['Prashanth','ಪ್ರಶಾಂತ್'], ownerPortrait:['Professional portrait of Prashanth','ಪ್ರಶಾಂತ್ ಅವರ ವೃತ್ತಿಪರ ಭಾವಚಿತ್ರ'], diary:['Daily planner','ದಿನದ ಯೋಜನೆ'],all:['All surveys','ಎಲ್ಲಾ ಸರ್ವೆಗಳು'],sketch:['Sketch files','ರೇಖಾಚಿತ್ರಗಳು'],
 settings:['Diary settings','ಡೈರಿ ಸೆಟ್ಟಿಂಗ್‌ಗಳು'], title:['Today’s schedule','ಇಂದಿನ ವೇಳಾಪಟ್ಟಿ'],schedule:['Survey schedule','ಸರ್ವೆ ವೇಳಾಪಟ್ಟಿ'],today:['Today','ಇಂದು'],tomorrow:['Tomorrow’s schedule','ನಾಳೆಯ ವೇಳಾಪಟ್ಟಿ'],
 add:['Add survey','ಸರ್ವೆ ಸೇರಿಸಿ'],am:['Morning','ಬೆಳಿಗ್ಗೆ'],pm:['Afternoon','ಮಧ್ಯಾಹ್ನ'], done:['Completed','ಪೂರ್ಣಗೊಂಡಿದೆ'],pending:['Scheduled','ನಿಗದಿಯಾಗಿದೆ'],
 progress:['Daily progress','ದಿನದ ಪ್ರಗತಿ'],total:['Total surveys','ಒಟ್ಟು ಸರ್ವೆಗಳು'],few:['surveys','ಸರ್ವೆಗಳು'],one:['survey','ಸರ್ವೆ'],left:['Remaining','ಬಾಕಿ'], number:['Sy. No.','ಸ. ನಂ.'],
 calendar:['Choose date','ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ'],prev:['Previous month','ಹಿಂದಿನ ತಿಂಗಳು'],next:['Next month','ಮುಂದಿನ ತಿಂಗಳು'], more:['Survey options','ಸರ್ವೆ ಆಯ್ಕೆಗಳು'],close:['Close','ಮುಚ್ಚಿ'],
 noDay:['No surveys scheduled','ಯಾವುದೇ ಸರ್ವೆ ನಿಗದಿಯಾಗಿಲ್ಲ'],emptyHint:['Choose another date or add a survey for this day.','ಬೇರೆ ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಈ ದಿನಕ್ಕೆ ಸರ್ವೆ ಸೇರಿಸಿ.'],
 find:['Village, name or survey no.','ಗ್ರಾಮ, ಹೆಸರು ಅಥವಾ ಸರ್ವೆ ಸಂಖ್ಯೆ'],any:['All statuses','ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು'],noMatch:['No matching entries','ಹೊಂದುವ ದಾಖಲೆಗಳು ಇಲ್ಲ'],noArt:['No sketches yet','ಇನ್ನೂ ರೇಖಾಚಿತ್ರಗಳಿಲ್ಲ'],noSurveys:['No surveys yet','ಇನ್ನೂ ಸರ್ವೆಗಳಿಲ್ಲ'],reset:['Clear filters','ಫಿಲ್ಟರ್ ತೆಗೆದುಹಾಕಿ'],
 edit:['Edit survey','ಸರ್ವೆ ತಿದ್ದುಪಡಿ'],delete:['Delete survey','ಸರ್ವೆ ಅಳಿಸಿ'],del:['Delete','ಅಳಿಸಿ'],sure:['Delete this survey and its sketch? This cannot be undone.','ಈ ಸರ್ವೆ ಮತ್ತು ರೇಖಾಚಿತ್ರವನ್ನು ಅಳಿಸಬೇಕೇ? ಇದನ್ನು ಹಿಂಪಡೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ.'],
 cancel:['Cancel','ರದ್ದುಮಾಡಿ'],save:['Save survey','ಸರ್ವೆ ಉಳಿಸಿ'],saved:['Survey saved','ಸರ್ವೆ ಉಳಿಸಲಾಗಿದೆ'],deleted:['Survey deleted','ಸರ್ವೆ ಅಳಿಸಲಾಗಿದೆ'],details:['Survey details','ಸರ್ವೆ ವಿವರಗಳು'],
 date:['Date','ದಿನಾಂಕ'],time:['Visit time','ಭೇಟಿಯ ಸಮಯ'],village:['Village / place','ಗ್ರಾಮ / ಸ್ಥಳ'],applicant:['Applicant name','ಅರ್ಜಿದಾರರ ಹೆಸರು'],sy:['Survey number','ಸರ್ವೆ ಸಂಖ್ಯೆ'],purpose:['Survey type','ಸರ್ವೆ ವಿಧ'],
 contact:['Phone number','ಫೋನ್ ಸಂಖ್ಯೆ'],landmark:['Landmark / directions','ಹತ್ತಿರದ ಗುರುತು / ದಾರಿ'],notes:['Field notes','ಕ್ಷೇತ್ರ ಟಿಪ್ಪಣಿಗಳು'],status:['Status','ಸ್ಥಿತಿ'],noteHint:['Measurements, boundary details, reminders…','ಅಳತೆ, ಗಡಿ ವಿವರಗಳು, ಜ್ಞಾಪನೆಗಳು…'],
 boundary:['Boundary survey','ಗಡಿ ಗುರುತಿಸುವಿಕೆ'],division:['Subdivision','ಪೋಡಿ'],measure:['Land measurement','ಜಮೀನು ಅಳತೆ'],verification:['Site inspection','ಸ್ಥಳ ಪರಿಶೀಲನೆ'],other:['Other','ಇತರೆ'],
 complete:['Mark completed','ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ'],reopen:['Mark as scheduled','ನಿಗದಿಯಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ'],newSketch:['Upload sketch','ಅಪ್‌ಲೋಡ್'],editSketch:['View sketch','ಚಿತ್ರ ವೀಕ್ಷಿಸಿ'],art:['Survey sketch','ಸರ್ವೆ ರೇಖಾಚಿತ್ರ'],
 choose:['Choose file','ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ'],replace:['Replace file','ಫೈಲ್ ಬದಲಿಸಿ'],removeFile:['Remove file','ಫೈಲ್ ತೆಗೆದುಹಾಕಿ'],use:['Attach file','ಫೈಲ್ ಸೇರಿಸಿ'],saveArt:['Save changes','ಬದಲಾವಣೆ ಉಳಿಸಿ'],
 imageErr:['Select a valid JPG, PNG or PDF file.','ಸರಿಯಾದ JPG, PNG ಅಥವಾ PDF ಆಯ್ಕೆಮಾಡಿ.'],fileLimit:['The file must be 15 MB or smaller.','ಫೈಲ್ ಗಾತ್ರ 15 MB ಅಥವಾ ಕಡಿಮೆ ಇರಬೇಕು.'],tip:['One JPG, PNG or PDF per survey, up to 15 MB.','ಪ್ರತಿ ಸರ್ವೆಗೆ ಒಂದು JPG, PNG ಅಥವಾ PDF ಫೈಲ್, ಗರಿಷ್ಠ 15 MB.'],getArt:['Download sketch','ರೇಖಾಚಿತ್ರ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'],removed:['Save to remove this attachment.','ಫೈಲ್ ತೆಗೆದುಹಾಕಲು ಉಳಿಸಿ.'],
 device:['Storage on this device','ಈ ಸಾಧನದಲ್ಲಿ ಸಂಗ್ರಹಣೆ'],storage:['Entries and sketches are saved in this browser only. Clearing site data removes them. Use sample details while testing.','ವಿವರಗಳು ಮತ್ತು ರೇಖಾಚಿತ್ರಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತವೆ. ಸೈಟ್ ಡೇಟಾ ತೆರವುಗೊಳಿಸಿದರೆ ಅವು ಅಳಿದುಹೋಗುತ್ತವೆ. ಪರೀಕ್ಷೆಗೆ ಮಾದರಿ ವಿವರಗಳನ್ನು ಬಳಸಿ.'],
 sample:['Sample surveys','ಮಾದರಿ ಸರ್ವೆಗಳು'],removeSample:['Remove sample surveys','ಮಾದರಿ ಸರ್ವೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ'],loadSample:['Load sample surveys','ಮಾದರಿ ಸರ್ವೆಗಳನ್ನು ಸೇರಿಸಿ'],sampleHint:['Remove the example visits to start your own diary. Surveys you add will stay.','ನಿಮ್ಮ ಡೈರಿ ಆರಂಭಿಸಲು ಮಾದರಿ ಸರ್ವೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ. ನೀವು ಸೇರಿಸಿದ ಸರ್ವೆಗಳು ಹಾಗೆಯೇ ಇರುತ್ತವೆ.'],
 removeConfirm:['Remove all sample surveys, including edits you made to them?','ನೀವು ಬದಲಾವಣೆ ಮಾಡಿದ ಮಾದರಿ ಸರ್ವೆಗಳೂ ಸೇರಿದಂತೆ ಎಲ್ಲಾ ಮಾದರಿ ಸರ್ವೆಗಳನ್ನು ತೆಗೆದುಹಾಕಬೇಕೇ?'],
 error:['Could not save. Check browser storage and try again.','ಉಳಿಸಲು ಆಗಲಿಲ್ಲ. ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'],memory:['Storage unavailable. Changes will last only until this page closes.','ಸಂಗ್ರಹಣೆ ಲಭ್ಯವಿಲ್ಲ. ಪುಟ ಮುಚ್ಚಿದಾಗ ಬದಲಾವಣೆಗಳು ಅಳಿಯುತ್ತವೆ.'],
 print:['Print day’s schedule','ದಿನದ ವೇಳಾಪಟ್ಟಿ ಮುದ್ರಿಸಿ'],required:['Enter a village or place.','ಗ್ರಾಮ ಅಥವಾ ಸ್ಥಳ ನಮೂದಿಸಿ.'],demo:['Sample','ಮಾದರಿ'],offline:['Saved in this browser','ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ'],download:['Download diary backup','ಡೈರಿ ಬ್ಯಾಕಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ']
};
Object.assign(copy,{
 home:['Home','ಮುಖಪುಟ'],addShort:['Add','ಸೇರಿಸಿ'],surveysShort:['Surveys','ಸರ್ವೆಗಳು'],pauseMotion:['Pause animation','ಅನಿಮೇಷನ್ ನಿಲ್ಲಿಸಿ'],playMotion:['Play animation','ಅನಿಮೇಷನ್ ಚಲಾಯಿಸಿ'],locations:['Locations','ಸ್ಥಳಗಳು'],reports:['Activity','ಚಟುವಟಿಕೆ'],
 night:['Dark mode','ರಾತ್ರಿ ಮೋಡ್'],light:['Light mode','ಬೆಳಕಿನ ಮೋಡ್'],
 goodMorning:['Good morning','ಶುಭೋದಯ'],goodAfternoon:['Good afternoon','ಶುಭ ಮಧ್ಯಾಹ್ನ'],goodEvening:['Good evening','ಶುಭ ಸಂಜೆ'],
 fieldDiary:['Your field diary','ನಿಮ್ಮ ಕ್ಷೇತ್ರ ಡೈರಿ'], dayPlan:['Daily schedule','ದಿನದ ವೇಳಾಪಟ್ಟಿ'],
 upcoming:['Next pending survey','ಮುಂದಿನ ಬಾಕಿ ಸರ್ವೆ'],allDone:['Day complete','ದಿನದ ಕೆಲಸ ಪೂರ್ಣ'], noUpcoming:['No pending visits','ಬಾಕಿ ಭೇಟಿಗಳಿಲ್ಲ'],
 week:['Week of','ವಾರ'],weekPrev:['Previous week','ಹಿಂದಿನ ವಾರ'],weekNext:['Next week','ಮುಂದಿನ ವಾರ'],monthOverview:['Monthly activity','ಮಾಸಿಕ ಚಟುವಟಿಕೆ'],viewReports:['View activity','ಚಟುವಟಿಕೆ ವೀಕ್ಷಿಸಿ'],
 navigate:['Navigate','ದಾರಿ'],call:['Call','ಕರೆ'],reschedule:['Reschedule','ಮರುನಿಗದಿ'],completeShort:['Complete','ಪೂರ್ಣಗೊಳಿಸಿ'],
 gps:['GPS coordinates','ಜಿಪಿಎಸ್ ನಿರ್ದೇಶಾಂಕಗಳು'],gpsHint:['Optional · use your current position at the site, or enter latitude, longitude.','ಐಚ್ಛಿಕ · ಸ್ಥಳದಲ್ಲಿನ ನಿಮ್ಮ ಸ್ಥಾನವನ್ನು ಬಳಸಿ ಅಥವಾ ಅಕ್ಷಾಂಶ, ರೇಖಾಂಶ ನಮೂದಿಸಿ.'],
 captureGPS:['Use my location','ನನ್ನ ಸ್ಥಳ ಬಳಸಿ'],gpsFailed:['Location unavailable. Allow location access or enter coordinates.','ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ.'],
 badGPS:['Enter valid latitude, longitude.','ಸರಿಯಾದ ಅಕ್ಷಾಂಶ, ರೇಖಾಂಶ ನಮೂದಿಸಿ.'],
 locationList:['Survey locations','ಸರ್ವೆ ಸ್ಥಳಗಳು'],mapHint:['Open a location in Google Maps. Saved GPS coordinates are used when available; otherwise the village is searched.','ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ಸ್ಥಳ ತೆರೆಯಿರಿ. ಜಿಪಿಎಸ್ ಇದ್ದರೆ ಅದನ್ನು, ಇಲ್ಲದಿದ್ದರೆ ಗ್ರಾಮವನ್ನು ಹುಡುಕಲಾಗುತ್ತದೆ.'],
 gpsPlot:['Saved GPS positions','ಉಳಿಸಿದ ಜಿಪಿಎಸ್ ಸ್ಥಾನಗಳು'],schematic:['Coordinate overview · not a boundary map','ನಿರ್ದೇಶಾಂಕ ನೋಟ · ಭೂ ಗಡಿ ನಕ್ಷೆಯಲ್ಲ'],noGPS:['No GPS positions saved for this day.','ಈ ದಿನಕ್ಕೆ ಜಿಪಿಎಸ್ ಸ್ಥಾನಗಳು ಉಳಿದಿಲ್ಲ.'],
 monthly:['Monthly overview','ಮಾಸಿಕ ನೋಟ'],completedRate:['Completion rate','ಪೂರ್ಣಗೊಂಡ ಪ್ರಮಾಣ'],byWeek:['Surveys by week of month','ತಿಂಗಳ ವಾರವಾರದ ಸರ್ವೆಗಳು'],byVillage:['Visits by village','ಗ್ರಾಮವಾರು ಭೇಟಿಗಳು'],
 todayLabel:['Today','ಇಂದು'],tomorrowLabel:['Tomorrow','ನಾಳೆ'],thisDay:['Selected day','ಆಯ್ದ ದಿನ'],selectedDate:['Selected date','ಆಯ್ದ ದಿನಾಂಕ'],now:['Now','ಈಗ'],
 monthEmpty:['No surveys in this month','ಈ ತಿಂಗಳಲ್ಲಿ ಸರ್ವೆಗಳಿಲ್ಲ'],sketchReady:['Sketch attached','ರೇಖಾಚಿತ್ರ ಲಗತ್ತಿಸಲಾಗಿದೆ'],
 private:['Private diary','ಖಾಸಗಿ ಡೈರಿ'],demoBadge:['Sample data','ಮಾದರಿ ಡೇಟಾ'],localBadge:['On this device','ಈ ಸಾಧನದಲ್ಲಿ'],moreOptions:['More','ಇನ್ನಷ್ಟು']
});
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let lang=0;
try{lang=localStorage.getItem('survey-lang')==='kn'?1:0}catch{}
const t=(key)=>copy[key]?.[lang]??key;
const pad=n=>('0'+n).slice(-2);
function indiaDate(){return new Date(Date.now()+19800000).toISOString().slice(0,10)}
const parseDay=day=>new Date(day+'T12:00:00Z');
const asDay=date=>date.toISOString().slice(0,10);
function shift(day,n){const d=parseDay(day);d.setUTCDate(d.getUTCDate()+n);return asDay(d)}
const fmtDate=(day,options={day:'numeric',month:'long',year:'numeric',weekday:'long'})=>new Intl.DateTimeFormat(lang?'kn-IN':'en-IN',{...options,timeZone:'UTC'}).format(parseDay(day));
function timeStr(time){const [hh,mm]=time.split(':');return [pad(+hh%12||12)+':'+mm,lang?(+hh<12?'ಪೂರ್ವಾಹ್ನ':'ಅಪರಾಹ್ನ'):(+hh<12?'AM':'PM')]}
const activeField=(s,f)=>lang&&s[f+'Kn']||s[f]||'';
const types=['boundary','division','measure','verification','other'];
const newId=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
let db,entries=[],temp=false;
function samples(){
 const seed=[
 [0,'09:00','Belvai','ಬೆಳುವಾಯಿ','Ramesh Gowda','ರಮೇಶ್ ಗೌಡ','42/3','boundary',1,'Meet near the bus stand. Check the north boundary.','ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ ಭೇಟಿ. ಉತ್ತರದ ಗಡಿ ಪರಿಶೀಲಿಸಿ.'],
 [0,'11:30','Moodbidri','ಮೂಡುಬಿದಿರೆ','Savitha Shetty','ಸವಿತಾ ಶೆಟ್ಟಿ','118/2A','division',2,'Bring a copy of the old sketch.','ಹಳೆಯ ರೇಖಾಚಿತ್ರದ ಪ್ರತಿ ತರಬೇಕು.'],
 [0,'14:00','Venoor','ವೇಣೂರು','Prakash Rao','ಪ್ರಕಾಶ್ ರಾವ್','76/1','measure',3,'Access from the road on the east.','ಪೂರ್ವದ ರಸ್ತೆಯಿಂದ ಪ್ರವೇಶ.'],
 [0,'16:30','Aladangady','ಅಳದಂಗಡಿ','Kavitha Jain','ಕವಿತಾ ಜೈನ್','203/4','verification',0],
 [1,'10:00','Karkala','ಕಾರ್ಕಳ','Ravi Kumar','ರವಿ ಕುಮಾರ್','93/2','boundary',0],
 [1,'14:30','Nitte','ನಿಟ್ಟೆ','Naveen Poojary','ನವೀನ್ ಪೂಜಾರಿ','65/1B','measure',0],
 [3,'11:00','Bajpe','ಬಜಪೆ','Anitha M.','ಅನಿತಾ ಎಂ.','23/7','verification',0],
 [5,'15:00','Bantwal','ಬಂಟ್ವಾಳ','Dinesh Kumar','ದಿನೇಶ್ ಕುಮಾರ್','84/3','boundary',0],
 [-2,'10:30','Kalladka','ಕಲ್ಲಡ್ಕ','Leela Rao','ಲೀಲಾ ರಾವ್','64/2','measure',4],
 [-5,'14:30','Hosabettu','ಹೊಸಬೆಟ್ಟು','Manoj Pai','ಮನೋಜ್ ಪೈ','17/2B','division',5],
 [-8,'09:30','Kinnigoli','ಕಿನ್ನಿಗೋಳಿ','Geetha K.','ಗೀತಾ ಕೆ.','55/6','boundary',6],
 [-11,'13:00','Mulki','ಮೂಲ್ಕಿ','Suresh Bhat','ಸುರೇಶ್ ಭಟ್','39/3','verification',0],
 [-14,'10:00','Kilpady','ಕಿಲ್ಪಾಡಿ','Meera Rai','ಮೀರಾ ರೈ','64/1','boundary',0]
 ];
 return seed.map(([offset,time,village,villageKn,applicant,applicantKn,sy,purpose,plot,notes='',notesKn=''],i)=>({id:newId(),sample:true,date:shift(indiaDate(),offset),time,village,villageKn,applicant,applicantKn,sy,purpose,notes,notesKn,done:offset<0||!i,art:plot?{plot,lines:[]}:null}))
}
function cleanProductionDiary(rows){
 const templates=samples();
 return rows.flatMap(row=>{
  if(row.sample!==true)return [row];
  const original=templates.find(x=>['village','applicant','sy','purpose','notes','villageKn','applicantKn','notesKn'].every(k=>(x[k]||'')===(row[k]||'')));
  if(original&&!row.contact&&!row.landmark&&!row.gps&&!row.art?.kind&&!row.art?.file&&!row.art?.photo&&!row.art?.lines?.length&&(!row.art||row.art.plot===original.art?.plot))return [];
  const kept={...row};delete kept.sample;return [kept];
 });
}
async function initDB(){
 if(!demoMode)throw Error('denied');
 try{
 db=await new Promise((resolve,reject)=>{const req=indexedDB.open(demoMode?'survey-diary-demo-v1':'survey-diary-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('planner');req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)});
 await new Promise((resolve,reject)=>{
  const txn=db.transaction('planner','readwrite'),store=txn.objectStore('planner'),q=store.get('surveys');
  txn.oncomplete=resolve;txn.onabort=()=>reject(txn.error);
  q.onsuccess=()=>{
   const rows=q.result;
   entries=rows??(demoMode?samples():[]);
   if(!demoMode&&entries.some(x=>x.sample===true)){entries=cleanProductionDiary(entries);store.put(entries,'surveys')}
   else if(rows===undefined)store.put(entries,'surveys');
  };
 });
 }catch{temp=true;entries=demoMode?samples():[]}

}
async function persist(list){
 if(!demoMode)throw Error('denied');
 if(!temp)await new Promise((resolve,reject)=>{const txn=db.transaction('planner','readwrite');txn.oncomplete=resolve;txn.onabort=txn.onerror=()=>reject(txn.error);txn.objectStore('planner').put(list,'surveys')});
 entries=list;
}
function downloadFile(data,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(data);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

