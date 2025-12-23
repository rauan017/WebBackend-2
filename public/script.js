async function loadUser() {
  const container = document.getElementById("container");
  container.innerHTML = "Loading...";

  const res = await fetch("/api/user");
  const data = await res.json();

  if (!data.user) {
    container.innerText = "Error loading profile";
    return;
  }

  container.innerHTML = `
    <div class="card">
      <div class="user-header">
        <img src="${data.user.picture}">
        <div>
          <b>${data.user.firstName} ${data.user.lastName}</b><br>
          ${data.user.gender}, ${data.user.age} years
        </div>
      </div>

      <div class="section">
        <b>Address:</b><br>
        ${data.user.address}, ${data.user.city}, ${data.user.country}
      </div>

      <div class="section">
        <b>Country Info:</b><br>
        Capital: ${data.country.capital}<br>
        Currency: ${data.country.currency}<br>
        Languages: ${data.country.languages}
      </div>

      <div class="section">
        <b>Exchange Rate:</b><br>
        USD: ${data.exchange?.usd ?? "N/A"}<br>
        KZT: ${data.exchange?.kzt ?? "N/A"}
      </div>

      <div class="section">
        <b>News:</b>
        <div class="news">
          ${
            data.news.length === 0
              ? "No news available."
              : data.news
                  .map(
                    (n) => `
                <div class="news-item">
                  <b>${n.title}</b><br>
                  ${n.description ?? ""}<br>
                  <a href="${n.url}" target="_blank">Read more</a>
                </div>
              `
                  )
                  .join("")
          }
        </div>
      </div>
    </div>
  `;
}
