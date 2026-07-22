const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

const uri = process.env.MONGODB_URI;

if (!uri) {
    console.error("MONGODB_URI bulunamadı!");
    process.exit(1);
}

const client = new MongoClient(uri);

let db;


async function start() {

    try {

        await client.connect();

        db = client.db("bazaltstok");

        console.log("MongoDB bağlantısı başarılı!");

        console.log(
            "Veritabanı hazır:",
            db.databaseName
        );


        app.listen(
            PORT,
            "0.0.0.0",
            () => {

                console.log(
                    "Sunucu çalışıyor. Port:",
                    PORT
                );

            }
        );


    } catch (error) {

        console.error(
            "MongoDB bağlantı hatası:",
            error
        );

        process.exit(1);

    }

}


// TÜM STOKLARI GETİR

app.get(
    "/api/stok",
    async (req, res) => {

        try {

            const stoklar =

                await db
                    .collection("stok")
                    .find()
                    .toArray();


            res.json(stoklar);


        } catch (error) {

            res.status(500).json({

                hata: error.message

            });

        }

    }
);


// YENİ STOK EKLE

app.post(
    "/api/stok",
    async (req, res) => {

        try {

            const stok =
                req.body;


            await db
                .collection("stok")
                .insertOne(stok);


            res.json({

                basarili: true,

                mesaj:
                    "Stok başarıyla kaydedildi."

            });


        } catch (error) {

            res.status(500).json({

                hata:
                    error.message

            });

        }

    }
);


// TÜM STOK ÇIKIŞLARINI GETİR

app.get(
    "/api/cikis",
    async (req, res) => {

        try {

            const cikislar =

                await db
                    .collection("cikislar")
                    .find()
                    .sort({
                        _id: -1
                    })
                    .toArray();


            res.json(cikislar);


        } catch (error) {

            res.status(500).json({

                hata:
                    error.message

            });

        }

    }
);


// STOK ÇIKIŞ KAYDI

app.post(
    "/api/cikis",
    async (req, res) => {

        try {

            const cikis =
                req.body;


            await db
                .collection("cikislar")
                .insertOne(cikis);


            res.json({

                basarili: true,

                mesaj:
                    "Stok çıkışı kaydedildi."

            });


        } catch (error) {

            res.status(500).json({

                hata:
                    error.message

            });

        }

    }
);


// STOK MİKTARINI GÜNCELLE

app.put(
    "/api/stok/:id",
    async (req, res) => {

        try {

            const id =
                req.params.id;


            const adet =
                Number(
                    req.body.adet
                );


            const m2 =
                Number(
                    req.body.m2
                );


            if (
                !ObjectId.isValid(id)
            ) {

                return res.status(400).json({

                    hata:
                        "Geçersiz stok ID'si."

                });

            }


            const sonuc =

                await db
                    .collection("stok")
                    .updateOne(

                        {

                            _id:
                                new ObjectId(id)

                        },

                        {

                            $set: {

                                adet:
                                    adet,

                                m2:
                                    m2

                            }

                        }

                    );


            if (
                sonuc.matchedCount === 0
            ) {

                return res.status(404).json({

                    hata:
                        "Stok bulunamadı."

                });

            }


            res.json({

                basarili: true,

                mesaj:
                    "Stok güncellendi."

            });


        } catch (error) {

            console.error(

                "Stok güncelleme hatası:",

                error

            );


            res.status(500).json({

                hata:
                    error.message

            });

        }

    }
);


// SUNUCUYU BAŞLAT

start();
