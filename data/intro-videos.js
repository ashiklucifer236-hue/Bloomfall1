(() => {
  // Roster order: leads, followed by the campaign rivals.
  window.Bloom.introClips=[
    {id:'afifa',name:'Afifa',title:'The Rosy Rebellion',width:784,height:832,duration:3.3125,audio:false},
    {id:'maliha',name:'Maliha',title:'The Quiet Revolution',width:1344,height:768,duration:6.583344,audio:true},
    {id:'tanha',name:'Tanha',title:'The Shadow Weaver',width:640,height:640,duration:3.3125,audio:false},
    {id:'priya',name:'Priya',title:'The Solar Flare',width:640,height:640,duration:3.3125,audio:false}
  ].map(c=>({...c,src:'assets/intros/'+c.id+'.mp4',poster:'assets/intros/'+c.id+'.jpg'}));
})();
