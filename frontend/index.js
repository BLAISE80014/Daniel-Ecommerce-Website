//popula categories
function shopnow() {
  window.location.href = "shop.html";
}
function view1() {
  window.location.href = "viewsugar.html";
}


function view2() {
  window.location.href = "viewoil.html";
}

function view3() {
  window.location.href = "viewbodylation.html";
}

function view4() {
  window.location.href = "viewbabyclothes.html";
}
function view5() {
  window.location.href= "viewslipper.html";
}
function view6() {
  window.location.href= "viewrice.html";
}
//signup form
function signup(){
  window.location.href="signup.html";
}
//slide image
  const swiper = new Swiper(".", {
    loop: true,          // Infinite loop
    autoplay: {
      delay: 3000,       // Auto-slide every 3 seconds
      disableOnInteraction: false,
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true,   // Clickable dots
    },
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
  });




