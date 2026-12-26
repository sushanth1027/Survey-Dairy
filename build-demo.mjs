import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const src=file=>readFileSync(join('dist',file),'utf8');
const asURI=(file,type)=>'data:'+type+';base64,'+readFileSync(join('dist',file)).toString('base64');
const styles=src('style.css').replaceAll('url(fields.svg)',()=>`url("${asURI('fields.svg','image/svg+xml')}")`)
 .replaceAll('url(survey-landscape.webp)',()=>`url("${asURI('survey-landscape.webp','image/webp')}")`)
 .replace(/url\((fonts\/[a-z]+\.ttf)\)/g,(_,p)=>`url("${asURI(p,'font/ttf')}")`);
const mark=asURI('mark.svg','image/svg+xml');
const portrait=process.env.INCLUDE_OWNER_PORTRAIT==='1' && existsSync(join('dist','prashanth-portrait.webp')) ? asURI('prashanth-portrait.webp','image/webp') : mark;
const licenses=['inter','dm-sans','noto'].map(n=>src('fonts/'+n+'-license.txt')).join('\n');
const output=src('index.html')
 .replace('<html lang','<html data-portable lang')
 .replace('href="./mark.svg"',()=>`href="${mark}"`)
 .replace(/<link rel="stylesheet" href="\.\/style\.css(?:\?[^"]*)?">/,()=>'<style>'+styles+'</style>')
 .replace(/<script defer .*?<\/script>\n/g,'')
 .replace('</body>',()=>['base','app','editor','field','cloud'].map(name=>'<script>\n'+src(name+'.js').replaceAll('src="mark.svg"','src="'+mark+'"').replaceAll('src="prashanth-portrait.webp"','src="'+portrait+'"')+'\n</script>').join('\n')+'\n<!-- Font licenses\n'+licenses+'\n-->\n</body>');
writeFileSync('dist/SurveyDiary-Demo.html',output);

