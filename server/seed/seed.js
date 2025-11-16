const {PrismaClient} = require('../generated/prisma');
const bcrypt = require('bcrypt');

const prismaClient = new PrismaClient();

const seed = async () => {
    const hashedPassword = await bcrypt.hash('password12345', 10);
    await prismaClient.$executeRaw`TRUNCATE TABLE "Plant", "User" RESTART IDENTITY CASCADE;`;
    const usersData = [
        {
            name: 'User One',
            email: 'userone@example.com',
            password: hashedPassword
        },
        {
            name: 'User Two',
            email: 'usertwo@example.com',
            password: hashedPassword
        },
        {
            name: 'User Three',
            email: 'userthree@example.com',
            password: hashedPassword
        },
        {
            name: 'User Four',
            email: 'userfour@example.com',
            password: hashedPassword
        },
        {
            name: 'User Five',
            email: 'userfive@example.com',
            password: hashedPassword
        }
    ];

    console.log("Seeding users...");

    await prismaClient.plant.deleteMany();
    await prismaClient.user.deleteMany();
    const createdUsers = [];
    for (const user of usersData) {
        const createdUser = await prismaClient.user.create({data: user});
        createdUsers.push(createdUser);
    }

    console.log(`Created ${createdUsers.length} users`);

    const plantsData = [
        {
            name: "Crin de padure",
            description: "Planta eleganta cu flori albe sau violet, intalnita in padurile umede din Romania.",
            wateringInterval: 6,
            isRare: true,
            lastWatered: new Date("2025-10-01").toISOString(),
        },
        {
            name: "Bujor romanesc",
            description: "Simbol national al Romaniei, bujorul are flori mari, rosii si parfumate.",
            wateringInterval: 7,
            isRare: false,
            lastWatered: new Date("2025-10-02").toISOString(),
        },
        {
            name: "Lacramioara",
            description: "Planta de primavara cu flori mici, albe si parfum discret. Prefer zonele umbroase.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-09-29").toISOString(),
        },
        {
            name: "Feriga comuna",
            description: "Planta perena iubitoare de umiditate, ideala pentru decorarea interiorului.",
            wateringInterval: 10,
            isRare: false,
            lastWatered: new Date("2025-09-30").toISOString(),
        },
        {
            name: "Iedera verde",
            description: "Planta agatatoare des intalnita, foarte buna pentru aerisirea si purificarea spatiului.",
            wateringInterval: 8,
            isRare: false,
            lastWatered: new Date("2025-10-03").toISOString(),
        },
        {
            name: "Busuioc",
            description: "Planta aromatica traditionala romaneasca, folosita atat in gastronomie, cat si in ritualuri.",
            wateringInterval: 3,
            isRare: false,
            lastWatered: new Date("2025-09-28").toISOString(),
        },
        {
            name: "Lavanda",
            description: "Cunoscuta pentru parfumul sau relaxant, lavanda creste bine in zone insorite.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-09-26").toISOString(),
        },
        {
            name: "Cactus romanesc (Echinocereus)",
            description: "Planta suculenta rezistenta la seceta, ideala pentru spatii luminoase si uscate.",
            wateringInterval: 15,
            isRare: true,
            lastWatered: new Date("2025-09-25").toISOString(),
        },
        {
            name: "Muscata",
            description: "Cea mai populara planta de balcon in Romania, usor de ingrijit si mereu colorata.",
            wateringInterval: 4,
            isRare: false,
            lastWatered: new Date("2025-09-29").toISOString(),
        },
        {
            name: "Crizantema",
            description: "Planta de toamna cu flori mari, variate ca forma si culoare, simbol al respectului.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-09-27").toISOString(),
        },
        {
            name: "Menta",
            description: "Planta aromatica cu frunze parfumate, ideala pentru ceaiuri si preparate culinare.",
            wateringInterval: 4,
            isRare: false,
            lastWatered: new Date("2025-10-04").toISOString(),
        },
        {
            name: "Rozmarin",
            description: "Planta aromatica mediteraneana, foarte folosita in bucataria romaneasca.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-10-05").toISOString(),
        },
        {
            name: "Trandafir salbatic",
            description: "Planta nativa cu flori rosii sau roz, foarte rezistenta si decorativa.",
            wateringInterval: 7,
            isRare: false,
            lastWatered: new Date("2025-09-28").toISOString(),
        },
        {
            name: "Aloe Vera",
            description: "Planta suculenta cu proprietati medicinale, usor de ingrijit.",
            wateringInterval: 14,
            isRare: false,
            lastWatered: new Date("2025-09-20").toISOString(),
        },
        {
            name: "Floarea soarelui",
            description: "Simbol al verii romanesti, cu flori mari galbene care urmaresc soarele.",
            wateringInterval: 4,
            isRare: false,
            lastWatered: new Date("2025-10-03").toISOString(),
        },
        {
            name: "Ghiocel",
            description: "Prima floare a primaverii, simbolizeaza speranta si reinceputul.",
            wateringInterval: 5,
            isRare: true,
            lastWatered: new Date("2025-10-01").toISOString(),
        },
        {
            name: "Salvia",
            description: "Planta aromatica si decorativa cu flori violete, ideala pentru gradini.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-09-30").toISOString(),
        },
        {
            name: "Margareta",
            description: "Floare simpla si vesela cu petale albe si centru galben.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-10-02").toISOString(),
        },
        {
            name: "Papadie",
            description: "Planta spontana cu flori galbene si proprietati medicinale.",
            wateringInterval: 4,
            isRare: false,
            lastWatered: new Date("2025-10-04").toISOString(),
        },
        {
            name: "Zambila",
            description: "Planta bulboasa cu flori parfumate, simbolizeaza dragostea sincera.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-09-29").toISOString(),
        },
        {
            name: "Begonie",
            description: "Planta ornamentala cu frunze si flori variate, ideala pentru interior.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-10-01").toISOString(),
        },
        {
            name: "Craspedia",
            description: "Planta decorativa cu flori globulare galbene, apreciata in aranjamente florale.",
            wateringInterval: 7,
            isRare: true,
            lastWatered: new Date("2025-09-26").toISOString(),
        },
        {
            name: "Nalba",
            description: "Planta traditionala romaneasca cu flori mari, folosita si in medicina populara.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-09-28").toISOString(),
        },
        {
            name: "Pelin",
            description: "Planta aromatica amara, folosita in retete traditionale si ceaiuri.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-10-03").toISOString(),
        },
        {
            name: "Floarea de colt",
            description: "Planta montana rara si protejata, simbol al Carpatilor romanesti.",
            wateringInterval: 8,
            isRare: true,
            lastWatered: new Date("2025-09-25").toISOString(),
        },

        {
            name: "Sakura (Cires japonez)",
            description: "Cires ornamental din Japonia, simbol al frumusetii efemere.",
            wateringInterval: 7,
            isRare: true,
            lastWatered: new Date("2025-10-06").toISOString(),
        },
        {
            name: "Baobab african",
            description: "Copac masiv din Africa, cunoscut pentru trunchiul sau gros si longevitate.",
            wateringInterval: 20,
            isRare: true,
            lastWatered: new Date("2025-09-15").toISOString(),
        },
        {
            name: "Lotus indian",
            description: "Floare sacra in cultura indiana, simbol al puritatii si renasterii.",
            wateringInterval: 4,
            isRare: true,
            lastWatered: new Date("2025-10-02").toISOString(),
        },
        {
            name: "Orhidee tropicala",
            description: "Planta exotica cu flori elegante, necesita ingrijire atenta si umiditate ridicata.",
            wateringInterval: 5,
            isRare: true,
            lastWatered: new Date("2025-10-05").toISOString(),
        },
        {
            name: "Bambus chinezesc",
            description: "Simbol al flexibilitatii si longevitatii in cultura asiatica.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-10-04").toISOString(),
        },
        {
            name: "Arțar canadian",
            description: "Copac faimos pentru frunzele sale rosii din toamna si siropul de arțar.",
            wateringInterval: 10,
            isRare: false,
            lastWatered: new Date("2025-09-30").toISOString(),
        },
        {
            name: "Cactus Saguaro",
            description: "Specie emblematica a desertului Arizona, poate trai peste 150 de ani.",
            wateringInterval: 20,
            isRare: true,
            lastWatered: new Date("2025-09-18").toISOString(),
        },
        {
            name: "Jacaranda",
            description: "Copac cu flori violet din America de Sud, des intalnit in Brazilia si Argentina.",
            wateringInterval: 8,
            isRare: true,
            lastWatered: new Date("2025-09-27").toISOString(),
        },
        {
            name: "Eucalyptus australian",
            description: "Arbore iconic al Australiei, esential pentru habitatul ursului koala.",
            wateringInterval: 9,
            isRare: false,
            lastWatered: new Date("2025-09-29").toISOString(),
        },
        {
            name: "Palmier de cocos",
            description: "Planta tropicala care ofera nuci de cocos si simbolizeaza vacanta eterna.",
            wateringInterval: 7,
            isRare: false,
            lastWatered: new Date("2025-10-03").toISOString(),
        },
        {
            name: "Trandafir englezesc",
            description: "Cunoscut pentru parfumul intens si florile sale bogate.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-10-04").toISOString(),
        },
        {
            name: "Tulipan olandez",
            description: "Floare simbol a Olandei, cultivata in nenumarate culori vibrante.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-10-01").toISOString(),
        },
        {
            name: "Hortensie franceza",
            description: "Planta ornamentala cu inflorescente mari si colorate.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-09-28").toISOString(),
        },
        {
            name: "Nepenthes (planta carnivora)",
            description: "Planta tropicala care captureaza insecte in capcane naturale.",
            wateringInterval: 4,
            isRare: true,
            lastWatered: new Date("2025-10-02").toISOString(),
        },
        {
            name: "Protea sud-africana",
            description: "Floare nationala a Africii de Sud, cunoscuta pentru forma sa spectaculoasa.",
            wateringInterval: 8,
            isRare: true,
            lastWatered: new Date("2025-09-29").toISOString(),
        },
        {
            name: "Lavatera spaniola",
            description: "Planta mediteraneana cu flori mari, roz sau violet.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-09-27").toISOString(),
        },
        {
            name: "Sequoia gigantica",
            description: "Cei mai inalti copaci din lume, originari din California.",
            wateringInterval: 15,
            isRare: true,
            lastWatered: new Date("2025-09-10").toISOString(),
        },
        {
            name: "Camellia japoneza",
            description: "Planta decorativa apreciata pentru florile sale roz si albe.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-10-03").toISOString(),
        },
        {
            name: "Bromelia amazoniana",
            description: "Planta tropicala colorata, prefera medii umede si lumina difuza.",
            wateringInterval: 4,
            isRare: true,
            lastWatered: new Date("2025-10-04").toISOString(),
        },
        {
            name: "Dracaena marginata",
            description: "Planta de interior africana, usor de intretinut si foarte populara.",
            wateringInterval: 10,
            isRare: false,
            lastWatered: new Date("2025-09-30").toISOString(),
        },
        {
            name: "Rafflesia arnoldii",
            description: "Cea mai mare floare din lume, originara din Indonezia, cu miros puternic.",
            wateringInterval: 12,
            isRare: true,
            lastWatered: new Date("2025-09-12").toISOString(),
        },
        {
            name: "Fuchsia chilena",
            description: "Planta pendenta cu flori roz-violete, originara din Chile.",
            wateringInterval: 5,
            isRare: false,
            lastWatered: new Date("2025-10-01").toISOString(),
        },
        {
            name: "Agave mexicana",
            description: "Planta suculenta folosita pentru producerea de tequila.",
            wateringInterval: 14,
            isRare: false,
            lastWatered: new Date("2025-09-20").toISOString(),
        },
        {
            name: "Tiare tahitiana",
            description: "Floarea nationala a Polineziei Franceze, folosita in parfumuri exotice.",
            wateringInterval: 6,
            isRare: true,
            lastWatered: new Date("2025-09-28").toISOString(),
        },
        {
            name: "Heleconia (Floarea papagal)",
            description: "Planta tropicala spectaculoasa din America Centrala, iubitoare de umiditate.",
            wateringInterval: 5,
            isRare: true,
            lastWatered: new Date("2025-09-29").toISOString(),
        },
        {
            name: "Lavatera maura",
            description: "Specie mediteraneana rezistenta, cu flori violet inchis.",
            wateringInterval: 6,
            isRare: false,
            lastWatered: new Date("2025-10-03").toISOString(),
        }
    ];


    console.log("Seeding plants...");

    for (let i = 0; i < plantsData.length; i++) {
        const userIndex = i % createdUsers.length;
        const plantWithOwner = {
            ...plantsData[i],
            ownerId: createdUsers[userIndex].id
        };
        await prismaClient.plant.create({data: plantWithOwner});
    }

    console.log(`Seeded ${plantsData.length} initial plants.`);
};

seed().catch((err) => {
    console.error("Error while seeding:", err);
    process.exit(1);
}).finally(async () => {
    await prismaClient.$disconnect();
});