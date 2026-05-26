import { food } from "../data/siteData";

const categories = [food.tiffins, food.veg, food.nonVeg, food.desserts];

export default function Food() {
  return (
    <section id="food" className="section section-food">
      <div className="container">
        <h2 className="section-title">Food</h2>
        <p className="section-lead">Breakfast, dishes, and deserts I love.</p>
        <div className="food-categories">
          {categories.map((cat) => (
            <div key={cat.title} className="food-category">
              <h3 className="food-cat-title">{cat.title}</h3>
              <ul className="food-list">
                {cat.items.map((item, i) => (
                  <li key={`${cat.title}-${i}`}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}



