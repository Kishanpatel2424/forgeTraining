import React,{useState} from 'react';
import {Alert,Linking} from 'react-native';
import {Body,Button,Card,Hero,Input,Title} from './ui.jsx';
import {toDisplay,toKg,today} from './training.mjs';

const sources=[
  ['8–12 vs. 25–35 reps','A small eight-week study in trained men reported similar average muscle-thickness gains. The participants trained several movements, so the study cannot isolate squat-specific effects.','https://pubmed.ncbi.nlm.nih.gov/25853914/'],
  ['Low vs. high load','A meta-analysis found similar average muscle growth across load ranges, with heavier loads generally favoring tested maximal strength. The included comparisons used sets performed to muscular failure.','https://pubmed.ncbi.nlm.nih.gov/28834797/'],
  ['Stopping with reps in reserve','Over eight weeks, 18 trained adults achieved similar average quadriceps growth on leg presses and extensions when they stopped with one or two reps in reserve. Training to failure caused greater acute fatigue. The experiment used leg press and extension.','https://pubmed.ncbi.nlm.nih.gov/38393985/'],
];
const read=url=>Linking.openURL(url).catch(()=>Alert.alert('Could not open the source','Try again when you have an internet connection.'));
export default function Learn({profile,measurements,put}) {
  const latest=measurements[0];
  const [body,setBody]=useState(()=>latest?toDisplay(latest.data.kg,profile.unit):'');
  const save=async ()=>{
    const day=today(),kg=toKg(Number(String(body).replace(',','.')),profile.unit);
    await put({kind:'measurement',id:day,day,data:{kg}});
  };
  return <>
    <Hero title="Train with purpose"><Body muted>Evidence and everyday nutrition for your workouts.</Body></Hero>
    <Card><Title>Can 8 and 25 squats both build muscle?</Title>
      <Body>Both can contribute if the sets are challenging. Heavier loads give you more specific practice for maximal strength. Lighter, higher-rep sets also develop muscular endurance, and a long squat set can be more demanding for breathing and discomfort.</Body>
      <Body>Challenge, total hard work, technique, recovery, and individual circumstances all matter. Studies describe averages across people. They cannot quantify your muscle gain from one workout.</Body>
    </Card>
    {sources.map(([title,description,url])=><Card key={url}><Title>{title}</Title><Body>{description}</Body>
      <Button label="Open public research" onPress={()=>read(url)}/></Card>)}
    <Card><Title>Protein and muscle gain</Title>
      <Body>In a resistance-training meta-analysis, muscle-gain benefits tended to level off around 1.6 g of total protein per kg of body weight per day on average. Individual needs vary. Eggs, Greek yogurt, beans, tofu, fish, and chicken are common options.</Body>
      <Input label={'Optional body weight ('+profile.unit+')'} value={body} numeric onChange={setBody}/>
      <Button label="Save weight and estimate protein" onPress={save}/>
      {latest&&<Body>About {Math.round(latest.data.kg*1.6)} g/day · {toDisplay(latest.data.kg,profile.unit)} {profile.unit} on {latest.day}</Body>}
      <Button label="Open protein meta-analysis" onPress={()=>read('https://bjsm.bmj.com/content/52/6/376')}/>
    </Card>
    <Card><Title>A sample day</Title>
      <Body>Breakfast · Greek yogurt, oats, berries, and nuts.</Body><Body>Lunch · Chicken or tofu, rice, and vegetables.</Body>
      <Body>Snack · Cottage cheese or edamame and fruit.</Body><Body>Dinner · Salmon or lentils, potatoes, and greens.</Body>
      <Body>Eat enough to support training and recovery. If your goal is muscle gain and your weight and lifts stall, an extra snack is an adjustable starting point. Carbohydrates fuel training. Dietary fats provide essential fatty acids and support vitamin absorption. Drink regularly and prioritize consistent sleep.</Body>
      <Body muted>This is general guidance. For a medical condition or specific dietary needs, ask a qualified clinician or registered dietitian.</Body>
    </Card>
  </>;
}
