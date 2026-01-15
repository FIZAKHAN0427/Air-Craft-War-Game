var app = document.querySelector("#app"); 

var gameContain = document.querySelector(".game-contain");

var btns = gameContain.querySelectorAll("button");
console.log(btns);

var gameBack = document.querySelector(".game-back");

var score = document.querySelector(".score");
console.log(score)

var restart = document.querySelector("#start");
var boxOffsetLeft = app.offsetLeft;
var boxOffsetTop = app.offsetTop;

window.requestAnimationFrame =
  window.requestAnimationFrame ||
  function (fn) {
    return setTimeout(fn, 1000 / 60);
  };
window.cancelAnimationFrame = window.cancelAnimationFrame || clearTimeout;

function checkPoint() {
  for (let i = 0; i < btns.length; i++) {
    
    btns[i].addEventListener("click", function (ev) {
      ev = ev || window.event;
      console.log(i);
      startGame(i, {
        x: ev.clientX - boxOffsetLeft,
        y: ev.clientY - boxOffsetTop,
      });
    });
  }
}
checkPoint();

function startGame(i, pos) {
  bgMove(i);
  hide();
  var p = aircraft(i, pos);
  EnemyAircraft(i,p);
  app.score = 0;
}


//Making bg Dynamic
function bgMove(i) {
  gameBack.style.backgroundImage = "url('img/bg_" + (i + 1) + ".jpg')";
  gameBack.style.backgroundSize = "contain";
  
  (function m() {
    i++;
    gameBack.style.backgroundPositionY = i + "px";
    gameBack.bgTimer = requestAnimationFrame(m);
  })();
}

function hide() {
  gameContain.style.display = "none";
  score.style.display = "block";
}

function aircraft(i, pos) {
  console.log(pos);
  var aircraftImg = new Image();
  
  aircraftImg.setAttribute("class", "aircraft");
  if (i >= 2) {
    aircraftImg.src = "./img/plane_1.png";
  } else {
    aircraftImg.src = "./img/plane_0.png";
  }
  gameBack.appendChild(aircraftImg);
  aircraftImg.width = 70;
  aircraftImg.height = 70;
  
  aircraftImg.style.left = pos.x - aircraftImg.width / 2 + "px";
  aircraftImg.style.top = pos.y - aircraftImg.height / 2 + "px";
 
  document.addEventListener("mousemove", function (ev) {
    ev = ev || window.event;
    var left = ev.clientX - boxOffsetLeft - aircraftImg.width / 2;
    var top = ev.clientY - boxOffsetTop - aircraftImg.width / 2;
   
    var leftMax = gameBack.clientWidth - aircraftImg.width / 2;
   
    var leftMin = -aircraftImg.width / 2;
    var topMax = gameBack.clientHeight - aircraftImg.height / 2;
    
    var topMin = 0;
    left = Math.max(left, leftMin);
    left = Math.min(left, leftMax);
    // console.log(left);
    top = Math.max(top, topMin);
    top = Math.min(top, topMax);
    aircraftImg.style.left = left + "px";
    aircraftImg.style.top = top + "px";
  });
  bullet(aircraftImg, i);
  return aircraftImg;
}

var biuall = document.querySelector("#BiuAll");
function bullet(aircraftImg, i) {

  app.timer = setInterval(() => {
    // score = 1000;
    if ( app.score >= 1000) {
      creatbullet(true, -1);
      creatbullet(true, 0);
      creatbullet(true, 1);
    } else if ( app.score >= 500) {
      creatbullet(true, -1);
      creatbullet(true, 1);
    } else {
      creatbullet(true, 0);
    }
  }, [200, 150, 100, 15][i]);
  
  var creatbullet = (flag, d) => {
    var bulletImg = new Image();
    bulletImg.src = "./img/fire.png";
    bulletImg.width = 30;
    bulletImg.height = 30;
    bulletImg.setAttribute("class", "bullet");
  
    var left =
      aircraftImg.offsetLeft + aircraftImg.width / 2 - bulletImg.width / 2;
    var top = aircraftImg.offsetTop - bulletImg.height + 5;
    if (flag) {
      left += bulletImg.width * d;
    }
    bulletImg.style.left = left + "px";
    bulletImg.style.top = top + "px";
    biuall.appendChild(bulletImg);
   
    function move() {
      var top = bulletImg.offsetTop - 20;
      
      if (top < -bulletImg.height) {
        // console.log(bulletImg.height);
        biuall.removeChild(bulletImg);
      } else {
        bulletImg.style.top = top + "px";
        requestAnimationFrame(move);
      }
    }
    setTimeout(function () {
      requestAnimationFrame(move);
    }, 50);
    // move();
  };
}

function EnemyAircraft(i,ownplane) {
 
  var num = 1;
  app.EnemyInterval = setInterval(() => {
    var EnemyImg = new Image();
  
    var index = num % 30 ? 1 : 0;
    EnemyImg.index = index;
   
    EnemyImg.HP = [20, 1][index];
   
    EnemyImg.setAttribute("class", "EnemyImg");
    EnemyImg.width = [104, 54][index];
    EnemyImg.height = [80, 40][index];
  
    var speed = [5, 6, 7, 8][i];
    
    EnemyImg.speed = speed + (Math.random() * 0.6 - 0.3)* speed;
   
    EnemyImg.speed *= index ? 1 : 0.5;
    // console.log(EnemyImg.speed);
    EnemyImg.src = "img/enemy_" + ["big", "small"][index] + ".png";
    
    EnemyImg.style.left =
      Math.random() * gameBack.clientWidth - EnemyImg.width / 2 + "px";
    EnemyImg.style.top = -EnemyImg.height + "px";
    gameBack.appendChild(EnemyImg);
    num++;
  
    function enemyMove() {
      if (EnemyImg.parentNode) {
       
        var top = EnemyImg.offsetTop;
        // console.log(top);
       
        top += EnemyImg.speed;
        if (top >= gameBack.clientHeight) {
          app.score--;
          score.innerHTML = app.score;
          gameBack.removeChild(EnemyImg);
        } else {
          EnemyImg.style.top = top + "px";
        
          var allBullet = biuall.children;
         
          for (var i = allBullet.length - 1; i >= 0; i--) {
            var objBullet = allBullet[i];
            
            if (collide(EnemyImg, objBullet)) {
              biuall.removeChild(objBullet);
              EnemyImg.HP--;
              if (!EnemyImg.HP) {
                app.score+=EnemyImg.index?2:20;
                score.innerHTML = app.score;
                blast(EnemyImg.offsetLeft,EnemyImg.offsetTop,EnemyImg.width,EnemyImg.height,index?0:2);
                gameBack.removeChild(EnemyImg);
                return;
              }
            }
          }
          
          if(ownplane.parentNode && collide(EnemyImg,ownplane)){
          
            blast(EnemyImg.offsetLeft,EnemyImg.offsetTop,EnemyImg.width,EnemyImg.height,index?0:2);
            
            blast(ownplane.offsetLeft,ownplane.offsetTop,ownplane.width,ownplane.height,1);
            gameBack.removeChild(EnemyImg);
            gameBack.removeChild(ownplane);
            GameOver();
            return
          }
          requestAnimationFrame(enemyMove);
        }
      }
    }
    requestAnimationFrame(enemyMove);
  }, [350, 150, 120, 40][i]);
}

function collide(obj1, obj2) {
  var t1 = obj1.offsetTop,
    b1 = t1 + obj1.clientHeight,
    l1 = obj1.offsetLeft,
    r1 = l1 + obj1.clientWidth;
  var t2 = obj2.offsetTop,
    b2 = t2 + obj2.clientHeight,
    l2 = obj2.offsetLeft,
    r2 = l2 + obj2.clientWidth;
  
  return !(b1 < t2 || t1 > b2 || r1 < l2 || l1 > r2);
}

function blast(left,top,width,height,t){
    var blastImg = new Image;
    blastImg.src = "img/"+["boom_small","plane_0","boom_big"] [t]+".png";
    blastImg.className = "blast"+['',2,''][t];
    blastImg.width = width;
    blastImg.height = height;
    blastImg.style.left = left+'px';
    blastImg.style.top = top+'px';
    gameBack.appendChild(blastImg);
    setTimeout(function(){
      blastImg.parentNode && gameBack.removeChild(blastImg);
  },[1200,2500,1200][t]);
}

 function GameOver(){
  document.onmousemove = null;
  clearInterval(app.timer);
  clearInterval(app.EnemyInterval);
  restart2();
}
var allReChild = restart.children;
console.log(allReChild);
function restart2(){
  score.style.display = "none";

  var s = app.score;
  var honor;

  if ( s < -300 ){
    honor = "Escape+MAX!!!";
}else if ( s < 10 ){
    honor = "I got it...I didn't think of it...";
}else if ( s < 30 ){
    honor = "Aircraft Master!";
}else if ( s < 100 ){
    honor = "First grade aircraft master";
}else if ( s < 200 ){
    honor = "Second grade aircraft master";
}else if ( s < 500 ){
    honor = "Medium Aircraft Master";
}else if ( s < 1000 ){
    honor = "High Quality Aircraft Master";
}else if ( s < 5000 ){
    honor = "End of the Airplane Master";
}else{
    honor = "Solitary purchase!";
}
  restart.style.display = "block";
  allReChild[0].children[0].innerHTML = s;
  allReChild[1].children[0].innerHTML = honor;
}

allReChild[2].addEventListener('click',function(ev){
  cancelAnimationFrame(gameBack.bgTimer);
  restart.style.display = "none";
  gameContain.style.display = "block";
  score.innerHTML = 0;
  gameBack.innerHTML = "<div id='BiuAll'></div>"
  biuall = document.getElementById("BiuAll");
  console.log(biuall);
  allBiu = biuall.children;
})


