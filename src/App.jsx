import AiPlanner from './AiPlanner.jsx';
import {snapshot} from './workout-review.mjs';
import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Alert} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {openDatabaseAsync} from 'expo-sqlite';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {backupOf,id,openStore,validateBackup} from './store.mjs';
import {defaults,today} from './training.mjs';
import {workoutCsv} from './transfer.mjs';
import {Body,Button,Card,Choice,Hero,Row,Title} from './ui.jsx';
import {ThemeProvider,getTheme} from './styles/theme-context.jsx';
import AppShell from './components/AppShell.jsx';
import {themeChoices,themeId} from './themes.mjs';
import Benchmarks from './Benchmarks.jsx';
import {Plan,Preferences} from './Plan.jsx';
import WorkoutLibrary from './WorkoutLibrary.jsx';
import Workout from './Workout.jsx';
import Progress from './Progress.jsx';
import Learn from './Learn.jsx';
import Schedule from './Schedule.jsx';
import CalendarSuggestions from './CalendarSuggestions.jsx';
import Cricket from './Cricket.jsx';
import CrossFitBenchmarks from './CrossFitBenchmarks.jsx';
import LiftProgram from './LiftProgram.jsx';
import {LockScreenSetting,useLockScreenTimer} from './LockScreenTimer.jsx';

const tabs=[['plan','Home'],['benchmark','Baseline'],['log','Workouts'],['progress','Progress'],['more','More']];
const fresh=()=>({status:'active',title:'Workout',notes:'',fatigue:'Normal',sets:[],targets:[],conditioning:null});
let startup;
function connect() {
  if(!startup)startup=openDatabaseAsync('forge-training.db').then(openStore).catch(error=>{startup=null;throw error;});
  return startup;
}
function TrainingApp() {
  const [database,setDatabase]=useState(null);
  const [records,setRecords]=useState([]);
  const [failure,setFailure]=useState('');
  const [startupAttempt,retry]=useState(0);
  const [page,go]=useState('plan');
  const [more,setMore]=useState('settings');
  const [selected,setSelected]=useState(null);
  const [scheduleSnapshot,setScheduleSnapshot]=useState(null);
  const [notice,setNotice]=useState('');
  const [transferring,setTransferring]=useState(false);
  const pending=useRef(Promise.resolve());
  const starting=useRef(false);
  useEffect(()=>{
    let live=true;
    connect().then(async store=>{
      const rows=await store.list();
      if(live){setRecords(rows);setDatabase(store);}
    }).catch(error=>{if(live)setFailure(error.message);});
    return ()=>{live=false;};
  },[startupAttempt]);

  const profileRecord=records.find(r=>r.kind==='profile');
  const profile=profileRecord?.data||defaults;
  const {theme,...trainingPreferences}=profile;
  const {color}=getTheme(theme);
  const cricket=records.find(r=>r.kind==='cricket-profile'&&r.id==='local');
  const bowlingSessions=records.filter(r=>r.kind==='bowling-session');
  const crossFitAttempts=records.filter(r=>r.kind==='crossfit-attempt');
  const liftProgram=records.find(r=>r.kind==='lift-program'&&r.id==='local');
  const dailyActivity=records.filter(r=>r.kind==='daily-activity');
  const workouts=records.filter(r=>r.kind==='workout');
  const lockScreenTimer=useLockScreenTimer(workouts,!!database);
  const benchmarks=records.filter(r=>r.kind==='benchmark');
  const measurements=records.filter(r=>r.kind==='measurement');
  const plans=records.filter(r=>r.kind==='plan');
  const schedule=records.find(r=>r.kind==='schedule'&&r.id==='local');
  const overrides=records.filter(r=>r.kind==='schedule-override'&&r.data.templateId==='local');
  const change=next=>{setNotice('');setScheduleSnapshot(null);go(next);};
  const queue=task=>{
    const operation=pending.current.then(task);
    pending.current=operation.catch(()=>{});
    return operation;
  };
  const put=record=>queue(async ()=>{
    try {
      await database.put(typeof record==='function'?await record():record);
      setRecords(await database.list());
      setNotice('Saved on this device.');
      return true;
    } catch(error) {
      Alert.alert('Could not save',error.message);
      return false;
    }
  });
  function updateDraft(operation){
    return queue(async()=>{
      try{
        await operation(database);
        setRecords(await database.list());
        setNotice('Updated on this device.');
        return true;
      }catch(error){Alert.alert('Plan unchanged',error.message);return false;}
    });
  }
  function updateProfile(changes) {
    return put(async ()=>{
      const saved=(await database.list()).find(record=>record.kind==='profile');
      return {kind:'profile',id:'local',day:today(),data:{...saved?.data,...changes}};
    });
  }
  async function saveProfile(data) {
    if(await updateProfile(data)&&!profileRecord)change('benchmark');
  }
  function openSchedule() {
    setScheduleSnapshot({
      template:schedule,overrides,
    });
    setNotice('');
  }
  const saveSchedule=approval=>queue(async ()=>{
    try {
      await database.approveSchedule(approval);
      setRecords(await database.list());
      setScheduleSnapshot(null);
      setNotice('Schedule approved and saved.');
    } catch(error) {
      setRecords(await database.list());
      Alert.alert('Could not approve schedule',error.message);
    }
  });
  async function startWorkout(plan,workoutDay=today()) {
    if(starting.current)return;
    starting.current=true;
    try {
      const workoutId=id();
      const data=plan?{...fresh(),title:plan.title,conditioning:plan.conditioning||null,prescription:plan.moves,
        targets:[...plan.moves.map(m=>m.name),...(plan.conditioning?[plan.conditioning.title]:[])],
        ...(plan.liftProgram?{liftProgram:plan.liftProgram}:{}),
        ...snapshot(plan)}:fresh();
      if(await put({kind:'workout',id:workoutId,day:workoutDay,data})){setSelected(workoutId);change('log');}
    } finally {starting.current=false;}
  }
  async function share(format) {
    setTransferring(true);
    try {
      if(!await Sharing.isAvailableAsync())throw new Error('File sharing is unavailable on this device.');
      const snapshot=await queue(()=>database.list());
      const json=format==='json';
      const file=new File(Paths.cache,'forge-'+(json?'backup':'workouts')+'-'+today()+'.'+format);
      file.write(json?JSON.stringify(backupOf(snapshot),null,2):workoutCsv(snapshot,profile.unit));
      await Sharing.shareAsync(file.uri,{mimeType:json?'application/json':'text/csv',UTI:json?'public.json':'public.comma-separated-values-text'});
    } catch(error) {Alert.alert('Export unavailable',error.message);}
    finally {setTransferring(false);}
  }
  async function pickBackup() {
    setTransferring(true);
    try {
      const selection=await DocumentPicker.getDocumentAsync({type:['application/json','text/plain','application/octet-stream'],copyToCacheDirectory:true});
      if(selection.canceled)return;
      const file=new File(selection.assets[0].uri);
      if(file.size>12_000_000)throw new Error('The backup is larger than 12 MB.');
      const backup=JSON.parse(await file.text());
      if(!validateBackup(backup))throw new Error('Choose a valid Forge mobile JSON backup.');
      Alert.alert('Replace local records?','This restores the selected backup. Export your current data first if you want to keep a copy.',[
        {text:'Cancel',style:'cancel'},
        {text:'Restore',style:'destructive',onPress:()=>queue(async ()=>{
          try {
            await database.restore(backup);
            setRecords(await database.list());
            setSelected(null);
            setNotice('Backup restored.');
          } catch(error) {Alert.alert('Restore failed',error.message);}
        })},
      ]);
    } catch(error) {Alert.alert('Could not open backup',error.message);}
    finally {setTransferring(false);}
  }

  let screen;
  if(!database)screen=<Hero title="Forge Training">{failure?<><Body>{failure}</Body>
    <Button label="Retry database" onPress={()=>{setFailure('');retry(attempt=>attempt+1);}}/></>:<ActivityIndicator color={color.accent}/>}</Hero>;
  else if(page==='benchmark')screen=<Benchmarks records={benchmarks} put={put} onDone={()=>change('plan')}/>;
  else if(page==='library')screen=<WorkoutLibrary profile={profile} onStart={startWorkout} onHistory={()=>{setSelected(null);change('log');}}/>;
  else if(page==='log')screen=<Workout workouts={workouts} selected={selected} setSelected={setSelected} onNew={startWorkout} profile={profile} put={put}/>;
  else if(page==='progress')screen=<Progress workouts={workouts} profile={profile} activityRecords={dailyActivity} put={put} onBench={()=>change('benchmark')}/>;
  else if(page==='more'){
    const screens=[
      {id:'ai',label:'AI planner',render:()=><AiPlanner profile={profile} schedule={schedule} overrides={overrides} workouts={workouts} benchmarks={benchmarks}
        saved={records.filter(r=>r.kind==='dated-plan')} onStart={startWorkout}
        onApprove={sessions=>updateDraft(db=>db.approveDraft(sessions,true))}
        onRemove={day=>updateDraft(db=>db.removeDraft(day))}/>},
      {id:'settings',label:'Settings',render:()=><>
        <Hero title="Settings & backup"><Body muted>Core features work offline. Workouts and measurements are saved on this device.</Body></Hero>
        {profileRecord&&<Card><Choice label="Appearance" values={themeChoices} value={themeId(theme)}
          onChange={next=>{
            updateProfile({theme:next});
          }}/></Card>}
        <LockScreenSetting settings={lockScreenTimer}/>
        <Card><Title>Backup and restore</Title>
          <Body>Uninstalling Forge or losing this phone can erase its local database. Save a JSON backup somewhere you can access again. CSV is for workout spreadsheets.</Body>
          <Row><Button primary disabled={transferring} label="Export JSON backup" onPress={()=>share('json')}/>
            <Button disabled={transferring} label="Export workout CSV" onPress={()=>share('csv')}/>
            <Button disabled={transferring} label="Restore JSON" onPress={pickBackup}/></Row>
        </Card>
        <Preferences key={JSON.stringify(trainingPreferences)} profile={trainingPreferences} onSave={saveProfile}/>
      </>},
      {id:'cricket',label:'Cricket',render:()=>
        <Cricket profile={cricket} sessions={bowlingSessions} put={put}/>},
      {id:'crossfit',label:'CrossFit benchmarks',render:()=>
        <CrossFitBenchmarks attempts={crossFitAttempts} put={put}/>},
      {id:'lift',label:'Lift program',render:()=>
        <LiftProgram program={liftProgram} profile={profile} workouts={workouts} put={put} onStart={startWorkout}/>},
      {id:'learn',label:'Research & nutrition',render:()=>
        <Learn profile={profile} measurements={measurements} put={put}/>},
    ];
    const selectedScreen=screens.find(item=>item.id===more)??screens[0];
    screen=<>
      <Row>
        {screens.map(({id,label})=><Button key={id} label={label}
          selected={selectedScreen.id===id} onPress={()=>setMore(id)}/>)}
      </Row>
      {selectedScreen.render()}
    </>;
  }
  else if(!profileRecord)screen=<><Hero title="Build your training week"><Body muted>Set your preferences, then log any baseline tests you are ready for.</Body>
    <Button label="Enter known benchmark results now" onPress={()=>change('benchmark')}/></Hero>
    <Preferences profile={profile} onSave={saveProfile}/></>;
  else screen=scheduleSnapshot?<Schedule {...scheduleSnapshot} onSave={saveSchedule} onClose={()=>setScheduleSnapshot(null)}/>:
    <><Button primary label="Explore workout library" onPress={()=>change('library')}/><Button label="Edit schedule" onPress={openSchedule}/>
      {schedule&&<CalendarSuggestions profile={profile} template={schedule} overrides={overrides} workouts={workouts} cricketRole={cricket?.data.role} bowlingSessions={bowlingSessions} liftProgram={liftProgram?.data} onStart={startWorkout}/>}
      <Plan profile={profile} plans={plans} workouts={workouts} put={put} onStart={startWorkout} onBench={()=>change('benchmark')}/></>;

  const screenKey=(scheduleSnapshot?'schedule':page)+'-'+(page==='log'?(selected||'history'):page==='more'?more:'');
  return <ThemeProvider theme={theme}>
    <AppShell screenKey={screenKey} notice={notice} tabs={database?tabs:[]} activeTab={page==='library'?'plan':page} onTab={change}>
      {screen}
    </AppShell>
  </ThemeProvider>;
}
export default function App(){return <SafeAreaProvider><TrainingApp/></SafeAreaProvider>;}
