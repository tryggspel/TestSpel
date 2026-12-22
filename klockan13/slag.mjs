// Bara ett svar per slag, även när flera inmatningssätt används samtidigt.
export class Slag {
  nummer=0; antal=0; oppet=false; senast=-Infinity;
  ring(){
    if(this.nummer>=13)return false;
    this.nummer++;
    this.oppet=true;
    return true;
  }
  tryck(t){
    if(!this.oppet||this.antal>=13||t-this.senast<210)return false;
    this.senast=t;this.oppet=false;this.antal++;
    return true;
  }
  slut(){this.oppet=false;this.nummer=13}
}
