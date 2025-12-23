import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.static("public"));

app.get("/api/user", async (req, res) => {
  try {
    // 1. Random User
    const uRes = await fetch("https://randomuser.me/api/");
    const uJson = await uRes.json();
    const u = uJson.results[0];

    const countryName = u.location.country;

    // 2. REST Countries
    const cRes = await fetch(
      `https://restcountries.com/v3.1/name/${countryName}`
    );
    const cJson = await cRes.json();

    if (!Array.isArray(cJson) || cJson.length === 0) {
      return res.status(500).json({ error: "Country not found" });
    }

    const country = cJson[0];

    const currencyCode = country.currencies
      ? Object.keys(country.currencies)[0]
      : null;

    const languages = country.languages
      ? Object.values(country.languages).join(", ")
      : "N/A";

    // 3. Exchange Rate
    let exchange = null;
    if (currencyCode) {
      const eRes = await fetch(
        `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_API_KEY}/latest/${currencyCode}`
      );
      const eJson = await eRes.json();

      exchange = {
        usd: eJson.conversion_rates?.USD ?? "N/A",
        kzt: eJson.conversion_rates?.KZT ?? "N/A",
      };
    }

    // 4. News
    const nRes = await fetch(
      `https://newsapi.org/v2/top-headlines?q=${countryName}&language=en&pageSize=5&apiKey=${process.env.NEWS_API_KEY}`
    );
    const nJson = await nRes.json();

    res.json({
      user: {
        firstName: u.name.first,
        lastName: u.name.last,
        gender: u.gender,
        age: u.dob.age,
        dob: u.dob.date,
        city: u.location.city,
        country: countryName,
        address: `${u.location.street.name} ${u.location.street.number}`,
        picture: u.picture.large,
      },
      country: {
        name: country.name.common,
        capital: country.capital?.[0] ?? "N/A",
        currency: currencyCode ?? "N/A",
        languages,
        flag: country.flags?.png ?? "",
      },
      exchange,
      news: nJson.articles ?? [],
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
