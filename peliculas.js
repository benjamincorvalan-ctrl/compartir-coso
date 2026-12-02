const PELICULAS = [ // Creación del arreglo donded estarán todas las películas. Dentro del arreglo se guardan objetos, uno por película
  {
    // Alicia, 1951
    id: "alicia1951",
    url: "pelicula.html?id=alicia1951",
    titulo: "Alicia en el país de las maravillas",
    anio: 1951,
    generos: ["animacion", "fantasia"],
    edad: 0,
    poster: "https://www.orsonandwelles.co.uk/cdn/shop/files/Alice-in-Wonderland-1951-US-1-Sheet-Film-Poster_zz_1200x.jpg?v=1759495954",
    trailer: "https://www.youtube.com/embed/k3ELVeMAftY",
    imdb: "https://www.imdb.com/title/tt0043274/",
    sinopsis: "Alicia sigue a un conejo blanco y descubre un mundo de personajes excéntricos, acertijos y situaciones que desafían toda lógica.",
    revision: false
  },
  {
    // Alicia, 2010
    id: "alicia2010",
    url: "pelicula.html?id=alicia2010",
    titulo: "Alicia en el país de las maravillas",
    anio: 2010,
    generos: ["animacion", "fantasia"],
    edad: 0,
    poster: "https://cdn.t3pedia.org/media/uploads/2025/10/07/3e81veEau7udzxBr173z396EdSJAwdIl.jpg",
    trailer: "https://www.youtube.com/embed/D3_EZBYf7V8",
    imdb: "https://www.imdb.com/title/tt1014759/",
    sinopsis: "Alicia regresa a un reino fantástico de su infancia y descubre que tiene un papel decisivo en la lucha contra la Reina Roja.",
    revision: false
  },
  {
    // Coraline y la puerta secreta
    id: "coraline",
    url: "pelicula.html?id=coraline",
    titulo: "Coraline y la puerta secreta",
    anio: 2009,
    generos: ["animacion", "fantasia"],
    edad: 0,
    poster: "https://cdn.posteritati.com/posters/000/000/053/066/coraline-md-web.jpg",
    trailer: "https://www.youtube.com/embed/P8lfdvXkhu0",
    imdb: "https://www.imdb.com/title/tt0327597/",
    sinopsis: "Coraline descubre una puerta a una realidad parecida a la suya, donde todo parece mejor, hasta que su Otra Madre muestra sus verdaderas intenciones.",
    revision: false
  },
  {
    // Mad Max: Furia en el camino
    id: "madmax",
    url: "pelicula.html?id=madmax",
    titulo: "Mad Max: Furia en el camino",
    anio: 2015,
    generos: ["accion", "fantasia"],
    edad: 0,
    poster: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTInhuhM21Hzxh9XVoxB6uK_BqJzFeYWPBJHsHsItJdlw&s=10",
    trailer: "https://www.youtube.com/watch?v=woHTUsl66BY",
    imdb: "https://www.imdb.com/es/title/tt1392190/",
    sinopsis: "Max Rockatansky, un expolicía de carreteras que deambula por un páramo desértico en vehículos modificados mientras intenta sobrevivir a la violencia y al colapso de la civilización.",
    revision: false
  },
  {
    // It
    id: "it",
    url: "pelicula.html?id=it",
    titulo: "It",
    anio: 2017,
    generos: ["terror", "suspenso"],
    edad: 18,
    poster: "https://cdn.posteritati.com/posters/000/000/053/969/it-md-web.jpg",
    trailer: "https://www.youtube.com/embed/FnCdOQsX5kc",
    imdb: "https://www.imdb.com/title/tt1396484/",
    sinopsis: "En Derry, un grupo de niños investiga misteriosas desapariciones y se enfrenta a Pennywise, un ser que se alimenta de sus temores.",
    revision: false
  },
  {
    // Los juegos del hambre
    id: "juegos",
    url: "pelicula.html?id=juegos",
    titulo: "Los juegos del hambre",
    anio: 2012,
    generos: ["accion", "fantasia"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BMWI1OGM4YjQtNmIxNi00YmE2LWJkNTAtY2Q0YjU4NTI5NWQyXkEyXkFqcGc%40._V1_.jpg",
    trailer: "https://www.youtube.com/embed/mfmrPu43DF8",
    imdb: "https://www.imdb.com/title/tt1392170/",
    sinopsis: "Katniss Everdeen se ofrece como tributo para salvar a su hermana y participa en una competencia televisada en la que solo puede sobrevivir una persona.",
    revision: false
  },
  {
    // Jurassic Park
    id: "jurassic",
    url: "pelicula.html?id=jurassic",
    titulo: "Jurassic Park",
    anio: 1993,
    generos: ["fantasia", "accion"],
    edad: 0,
    poster: "https://www.posterpalace.com/cdn/shop/products/jurassic-park-us-one-sheet-1993-original-release-posterpalacecom-228589.jpg?v=1671388294&width=1946",
    trailer: "https://www.youtube.com/embed/QWBKEmWWL38",
    imdb: "https://www.imdb.com/title/tt0107290/",
    sinopsis: "Un parque temático con dinosaurios clonados se convierte en una pesadilla cuando fallan los sistemas de seguridad y los animales quedan libres.",
    revision: false
  },
  {
    // La la land
    id: "lalaland",
    url: "pelicula.html?id=lalaland",
    titulo: "La La Land",
    anio: 2016,
    generos: ["romance", "drama"],
    edad: 0,
    poster: "https://cdn.posteritati.com/posters/000/000/068/608/la-la-land-md-web.jpg",
    trailer: "https://www.youtube.com/embed/0pdqf4P9MB8",
    imdb: "https://www.imdb.com/title/tt3783958/",
    sinopsis: "Mia, aspirante a actriz, y Sebastian, pianista de jazz, se enamoran en Los Ángeles mientras persiguen sus sueños y enfrentan decisiones difíciles.",
    revision: false
  },
  {
    // Minions: Nace un villano
    id: "minion",
    url: "pelicula.html?id=minion",
    titulo: "Minions: Nace un villano",
    anio: 2022,
    generos: ["fantasia", "comedia", "animacion"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/I/81ffeOxg3gL._AC_UF1000,1000_QL80_.jpg",
    trailer: "https://www.youtube.com/embed/98Gym6CazPs",
    imdb: "https://www.imdb.com/title/tt5113044/",
    sinopsis: "En los años setenta, un joven Gru sueña con convertirse en un gran supervillano. Cuando intenta unirse al grupo de los Vicio 6, sus planes salen mal y termina viviendo una aventura junto a los Minions, quienes lo ayudan a enfrentar nuevos peligros.",
    revision: false
  },
  {
    // Obsession
    id: "obsesion",
    url: "pelicula.html?id=obsesion",
    titulo: "Obsesión",
    anio: 2025,
    generos: ["romance", "terror", "suspenso"],
    edad: 18,
    poster: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8HI8WEI0u2Q5y7nJt-S6UvaKRuOKBzopAZu2hHT4vKO0JEvnxXM501bA&s=10",
    trailer: "https://www.youtube.com/embed/0G5CjgPw1x4",
    imdb: "https://www.imdb.com/title/tt37287335/",
    sinopsis: "Bear recurre a un objeto misterioso para conquistar a Nikki, su amor de toda la vida. Cuando el deseo se cumple, comienza una obsesión cada vez más aterradora.",
    revision: false
  },
  {
    // Resident Evil
    id: "resident-evil",
    url: "pelicula.html?id=resident-evil",
    titulo: "Resident Evil",
    anio: 2026,
    generos: ["terror", "fantasia", "suspenso"],
    edad: 18,
    poster: "https://resizing.flixster.com/8UjdqEXuMDD1Pvo-66b2KeHxL1g%3D/ems.cHJkLWVtcy1hc3NldHMvbW92aWVzLzczNjk4OThmLTZjNmUtNGRkMC1hNDM0LTA3N2IyNTJlNGNiNy5qcGc%3D",
    trailer: "https://www.youtube.com/embed/mNd1gb19A-c",
    imdb: "https://www.imdb.com/title/tt35538033/",
    sinopsis: "Bryan, un mensajero médico, queda atrapado en una noche de caos y criaturas mutadas mientras intenta sobrevivir a un brote aterrador.",
    revision: false
  },
  {
    // Shrek
    id: "shrek",
    url: "pelicula.html?id=shrek",
    titulo: "Shrek",
    anio: 2001,
    generos: ["animacion", "fantasia", "comedia"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BN2FkMTRkNTUtYTI0NC00ZjI4LWI5MzUtMDFmOGY0NmU2OGY1XkEyXkFqcGc@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/CwXOrWvPBPk",
    imdb: "https://www.imdb.com/title/tt0126029/",
    sinopsis: "Un ogro solitario ve su pantano invadido por criaturas de cuentos de hadas desterradas por el malvado Lord Farquaad.",
    revision: false
  },
  {
    // Son como niños
    id: "soncomoninos",
    url: "pelicula.html?id=soncomoninos",
    titulo: "Son como niños",
    anio: 2010,
    generos: ["comedia"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BMjA0ODYwNzU5Nl5BMl5BanBnXkFtZTcwNTI1MTgxMw%40%40._V1_.jpg",
    trailer: "https://www.youtube.com/embed/e01NVCveGkg",
    imdb: "https://www.imdb.com/title/tt1375670/",
    sinopsis: "Cinco amigos de la infancia se reúnen con sus familias tras la muerte de su antiguo entrenador y descubren que crecer no siempre significa madurar.",
    revision: false
  },
  {
    // Siper-Man: A través del Spider-Verso
    id: "spider-verso",
    url: "pelicula.html?id=spider-verso",
    titulo: "Spider-Man: A través del Spider-Verso",
    anio: 2023,
    generos: ["fantasia", "accion", "animacion"],
    edad: 0,
    poster: "https://pixieposters.co.uk/cdn/shop/files/spiderman_14_-gigapixel-standard-height-2480px.jpg?v=1714059878",
    trailer: "https://www.youtube.com/embed/cqGjhVJWtEg",
    imdb: "https://www.imdb.com/title/tt9362722/",
    sinopsis: "Miles Morales vuelve a encontrarse con Gwen Stacy y viaja por el multiverso. Allí conoce a otros Spider-Man, pero debe decidir qué significa realmente ser un héroe.",
    revision: false
  },
  {
    // The Truman Show
    id: "truman",
    url: "pelicula.html?id=truman",
    titulo: "The Truman Show",
    anio: 1998,
    generos: ["romance", "drama"],
    edad: 0,
    poster: "https://pastposters.com/cdn/shop/files/truman-show-cinema-one-sheet-movie-poster-_1_1932d0e1-8a56-48ad-909a-93e888ce279f.jpg?v=1746699208",
    trailer: "https://www.youtube.com/embed/dlnmQbPGuls",
    imdb: "https://www.imdb.com/title/tt0120382/",
    sinopsis: "Truman Burbank vive una vida aparentemente perfecta, hasta que empieza a sospechar que su entorno es un gigantesco programa de televisión.",
    revision: false
  },
  {
    // Viernes 13
    id: "viernes13",
    url: "pelicula.html?id=viernes13",
    titulo: "Viernes 13",
    anio: 1980,
    generos: ["terror", "suspenso"],
    edad: 18,
    poster: "https://cdn.posteritati.com/posters/000/000/059/931/friday-the-13th-md-web.jpg",
    trailer: "https://www.youtube.com/embed/Xqqej9T2gqI",
    imdb: "https://www.imdb.com/title/tt0080761/",
    sinopsis: "Un grupo de jóvenes monitores de campamento es acechado por un asesino implacable en Crystal Lake.",
    revision: false
  },
  {
    // La fiesta de las salchichas
    id: "salchicha",
    url: "pelicula.html?id=salchicha",
    titulo: "La fiesta de las salchichas",
    anio: 2016,
    generos: ["animacion", "comedia"],
    edad: 18,
    poster: "https://upload.wikimedia.org/wikipedia/en/f/f7/Sausage_Party_logo.png",
    trailer: "https://www.youtube.com/embed/WVAcTZKTgmc",
    imdb: "https://www.imdb.com/title/tt1700841/",
    sinopsis: "Una salchicha lidera a un grupo de productos de supermercado en una búsqueda para descubrir la verdad sobre su existencia y lo que ocurre cuando son elegidos.",
    revision: false
  },
  {
    // El chacotero sentimental
    id: "elchacotero",
    url: "pelicula.html?id=elchacotero",
    titulo: "El chacotero sentimental",
    anio: 1999,
    generos: ["drama"],
    edad: 21,
    poster: "https://cdn.cclm.cl/web/wp-content/uploads/2022/05/el-chacotero-afiche.jpg",
    trailer: "https://www.youtube.com/embed/9h1X7g7uZ8Y",
    imdb: "https://www.imdb.com/title/tt0221069/",
    sinopsis: "Tres historias de amor, humor y drama inspiradas en los relatos reales enviados por auditores al popular programa radial chileno.",
    revision: false
  },
  {
    // Orgullo y prejuicio
    id: "orgullo-prejuicio",
    url: "pelicula.html?id=orgullo-prejuicio",
    titulo: "Orgullo y prejuicio",
    anio: 2005,
    generos: ["romance", "drama"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BZjBlODgwZWEtODcxMi00OTY5LWEyOTItODE2MDBjZjU0ZDU3XkEyXkFqcGc@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/1dYv5u6v55Y",
    imdb: "https://www.imdb.com/title/tt0414387/",
    sinopsis: "En la Inglaterra del siglo XVIII, Elizabeth Bennet y el orgulloso Sr. Darcy deben superar sus propios prejuicios para descubrir sus verdaderos sentimientos.",
    revision: false
  },
  {
    // Ironman
    id: "ironman",
    url: "pelicula.html?id=ironman",
    titulo: "Iron Man",
    anio: 2008,
    generos: ["accion", "aventura", "cienciaficcion"],
    edad: 0,
    poster: "https://filmartgallery.com/cdn/shop/products/Iron-Man-Vintage-Movie-Poster-Original_5000x.jpg?v=1771946434",
    trailer: "https://www.youtube.com/embed/8ugaeA-nMTc",
    imdb: "https://www.imdb.com/title/tt0371746/",
    sinopsis: "Tras ser secuestrado en territorio enemigo, el genio multimillonario Tony Stark construye una armadura de alta tecnología para escapar y combatir el mal.",
    revision: false
  },
  {
    // Interestellar
    id: "interstellar",
    url: "pelicula.html?id=interstellar",
    titulo: "Interestelar",
    anio: 2014,
    generos: ["cienciaficcion", "aventura", "drama"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/zSWdZVtXT7E",
    imdb: "https://www.imdb.com/title/tt0816692/",
    sinopsis: "Un grupo de exploradores viaja a través de un agujero de gusano en el espacio en un intento por garantizar la supervivencia de la humanidad.",
    revision: false
  },
  {
    // El conjuro
    id: "el-conjuro",
    url: "pelicula.html?id=el-conjuro",
    titulo: "El conjuro",
    anio: 2013,
    generos: ["terror", "suspenso"],
    edad: 14,
    poster: "https://m.media-amazon.com/images/M/MV5BMTM3NjA1NDMyMV5BMl5BanBnXkFtZTcwMDQzNDMzOQ@@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/k10ETZ41q5o",
    imdb: "https://www.imdb.com/title/tt1457767/",
    sinopsis: "Los investigadores paranormales Ed y Lorraine Warren acuden a ayudar a una familia aterrorizada por una presencia oscura en su granja aislada.",
    revision: false
  },
  {
    // El gran showman
    id: "el-gran-showman",
    url: "pelicula.html?id=el-gran-showman",
    titulo: "El gran showman",
    anio: 2017,
    generos: ["musical", "drama"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/I/A1xtY0JrUUL.jpg",
    trailer: "https://www.youtube.com/embed/AXCTMGYUg9A",
    imdb: "https://www.imdb.com/title/tt1485796/",
    sinopsis: "Inspirada en la historia de P.T. Barnum, celebra el nacimiento del mundo del espectáculo y la creación de un circo que se convirtió en sensación mundial.",
    revision: false
  },
  {
    // Cocos
    id: "coco",
    url: "pelicula.html?id=coco",
    titulo: "Coco",
    anio: 2017,
    generos: ["animacion", "fantasia", "musical", "aventura"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BYjQ5NjM0Y2YtNjZkNC00ZDhkLWJjMWItN2QyNzFkMDE3ZjAxXkEyXkFqcGdeQXVyODIxMzk5NjA@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/Ga6RYejo6Hk",
    imdb: "https://www.imdb.com/title/tt2380307/",
    sinopsis: "Miguel, un aspirante a músico, se embarca en un viaje extraordinario a la mágica Tierra de los Muertos para descubrir la historia oculta de su familia.",
    revision: false
  },
  {
    // Batman: El caballero de la noche
    id: "batman-caballero-noche",
    url: "pelicula.html?id=batman-caballero-noche",
    titulo: "Batman: El caballero de la noche",
    anio: 2008,
    generos: ["accion", "suspenso", "drama"],
    edad: 14,
    poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/EXeTwQWrcwY",
    imdb: "https://www.imdb.com/title/tt0468569/",
    sinopsis: "Con la ayuda del teniente Jim Gordon y el fiscal Harvey Dent, Batman se propone desmantelar el crimen organizado en Gotham, pero enfrenta al caótico Joker.",
    revision: false
  },
  {
    // Titanic
    id: "titanic",
    url: "pelicula.html?id=titanic",
    titulo: "Titanic",
    anio: 1997,
    generos: ["romance", "drama"],
    edad: 14,
    poster: "https://m.media-amazon.com/images/M/MV5BMDdmZGU3NDQtY2E5My00ZTliLWIzOTUtMTY4ZGI1YjdiNjk3XkEyXkFqcGdeQXVyNTA4NzY1MzY@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/kVrqfYjkFdQ",
    imdb: "https://www.imdb.com/title/tt0120338/",
    sinopsis: "Una joven aristócrata se enamora de un artista humilde a bordo del lujoso y desafortunado transatlántico RMS Titanic.",
    revision: false
  },
  {
    // Deadpool
    id: "deadpool",
    url: "pelicula.html?id=deadpool",
    titulo: "Deadpool",
    anio: 2016,
    generos: ["accion", "comedia", "cienciaficcion"],
    edad: 18,
    poster: "https://m.media-amazon.com/images/M/MV5BYzE5MjY1ZDgtMTkyNC00MTMyLThhMjAtZGI5OTE1NzFlZGJjXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/ONHBaC-pfsk",
    imdb: "https://www.imdb.com/title/tt1431045/",
    sinopsis: "Un exoperativo de las fuerzas especiales sometido a un experimento que le otorga poderes de curación acelerada adopta el alter ego de Deadpool.",
    revision: false
  },
  {
    // El viaje de Chihiro
    id: "el-viaje-de-chihiro",
    url: "pelicula.html?id=el-viaje-de-chihiro",
    titulo: "El viaje de Chihiro",
    anio: 2001,
    generos: ["animacion", "fantasia", "aventura"],
    edad: 0,
    poster: "https://hips.hearstapps.com/hmg-prod/images/el-viaje-de-chihiro-2-1560703455.jpg",
    trailer: "https://www.youtube.com/embed/ByXuk9QqQkk",
    imdb: "https://www.imdb.com/title/tt0245429/",
    sinopsis: "Durante la mudanza de su familia, una niña de 10 años entra en un mundo gobernado por dioses, brujas y espíritus donde los humanos son convertidos en bestias.",
    revision: false
  },
  {
    // Parasite
    id: "parasitos",
    url: "pelicula.html?id=parasitos",
    titulo: "Parásitos",
    anio: 2019,
    generos: ["suspenso", "drama"],
    edad: 14,
    poster: "https://m.media-amazon.com/images/M/MV5BYWZjMjk3ZTItODQ2ZC00NTY5LWE0ZDYtZTI3MjcwN2Q5NTVkXkEyXkFqcGdeQXVyODk4OTc3MTY@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/5xH0HfJHsaY",
    imdb: "https://www.imdb.com/title/tt6751668/",
    sinopsis: "La codicia y la discriminación de clases amenazan la recién formada relación simbiótica entre la adinerada familia Park y el empobrecido clan Kim.",
    revision: false
  },
  {
    // Toy Story
    id: "toy-story",
    url: "pelicula.html?id=toy-story",
    titulo: "Toy Story",
    anio: 1995,
    generos: ["animacion", "comedia", "aventura"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BMDU2ZWJlMjktMTRhMy00ZTA5LWEzNDgtYmNmZTEwZTViZWJkXkEyXkFqcGdeQXVyNDQ2OTk4MzI@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/v-PjgYDrg70",
    imdb: "https://www.imdb.com/title/tt0114709/",
    sinopsis: "Un muñeco vaquero se siente profundamente amenazado y celoso cuando una nueva figura de acción espacial lo suplanta como el juguete favorito de un niño.",
    revision: false
  },
  {
    // Mamma Mia!
    id: "mamma-mia",
    url: "pelicula.html?id=mamma-mia",
    titulo: "Mamma Mia!",
    anio: 2008,
    generos: ["musical", "comedia", "romance"],
    edad: 0,
    poster: "https://m.media-amazon.com/images/M/MV5BMTA2MDU0MjM0MzReQTJeQWpwZ15BbWU3MDYwNzgwNzE@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/lkN-A00WLYE",
    imdb: "https://www.imdb.com/title/tt0795421/",
    sinopsis: "En una isla griega, una futura novia invita en secreto a tres hombres del pasado de su madre con la esperanza de descubrir cuál de ellos es su verdadero padre.",
    revision: false
  },
  {
    // Oppenheimer
    id: "oppenheimer",
    url: "pelicula.html?id=oppenheimer",
    titulo: "Oppenheimer",
    anio: 2023,
    generos: ["drama", "suspenso"],
    edad: 14,
    poster: "https://m.media-amazon.com/images/M/MV5BMDBmYTZjNjUtN2M1MS00MTQ2LTk2ODgtNzc2M2QyZGE5NTVjXkEyXkFqcGdeQXVyNzAwMjU2MTY@._V1_.jpg",
    trailer: "https://www.youtube.com/embed/uYPbbksJxIg",
    imdb: "https://www.imdb.com/title/tt15398776/",
    sinopsis: "La historia del físico estadounidense J. Robert Oppenheimer y su papel decisivo en el desarrollo de la bomba atómica durante el Proyecto Manhattan.",
    revision: false
  }
];