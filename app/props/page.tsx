import Greeting from "./components/Greeting";

export default function Home() {
  const people = [
    {
      name: "Riyad",
      age: 32,
     job:"Engineer",
     salary: 50000,
    },
    {
      name: "Rahim",
      age: 45,
      job: "Designer",
      salary: 60000,
    },
    {
      name: "Karim",
      age: 23,
      job: "Designer",
      salary: 55000,
    },
    {
      name: "Karim",
      age: 23,
      job: "Designer",
      salary: 55000,
    },
    {
      name: "Karimon",
      age: 33,
      job: "Designer",
      salary: 65000,
    },
  ];

  return (
    <main>
      {people.map((person) => (
        <Greeting
          key={person.name}
          name={person.name}
          age={person.age}
          job={person.job}
          salary={person.salary}
        />
      ))}
    </main>
  );
}