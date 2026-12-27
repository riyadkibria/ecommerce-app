type MyGreetingProps = {
  name: string;
  age: number;
  job: string;
  salary: number;
};

export default function Greeting({
  name,
  age,
  job,
  salary,
}: MyGreetingProps) {
  return (
    <div>
      <h2>{name}</h2>
      <p>Age: {age}</p>
      <p>Salary: {salary}</p>
      <p>Job: {job}</p>
    </div>
  );
}