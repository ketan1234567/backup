export const employees = [
  { id: "1001", name: "Amit Sharma", department: "Tech", photo: "https://i.pravatar.cc/150?img=1" },
  { id: "1002", name: "Neha Verma", department: "HR", photo: "https://i.pravatar.cc/150?img=2" },
  { id: "1003", name: "Rahul Singh", department: "Marketing", photo: "https://i.pravatar.cc/150?img=3" },
  { id: "1004", name: "Priya Mehta", department: "Finance", photo: "https://i.pravatar.cc/150?img=4" },
  { id: "1005", name: "Karan Patel", department: "Operations", photo: "https://i.pravatar.cc/150?img=5" },
  { id: "1006", name: "Sneha Iyer", department: "Design", photo: "https://i.pravatar.cc/150?img=6" },
  { id: "1007", name: "Arjun Nair", department: "Tech", photo: "https://i.pravatar.cc/150?img=7" },
  { id: "1008", name: "Pooja Gupta", department: "HR", photo: "https://i.pravatar.cc/150?img=8" },
  { id: "1009", name: "Rohit Das", department: "Marketing", photo: "https://i.pravatar.cc/150?img=9" },
  { id: "1010", name: "Anjali Kapoor", department: "Finance", photo: "https://i.pravatar.cc/150?img=10" },
  { id: "1011", name: "Vikram Rao", department: "Operations", photo: "https://i.pravatar.cc/150?img=11" },
  { id: "1012", name: "Meera Joshi", department: "Design", photo: "https://i.pravatar.cc/150?img=12" },
  { id: "1013", name: "Siddharth Jain", department: "Tech", photo: "https://i.pravatar.cc/150?img=13" },
  { id: "1014", name: "Kavita Singh", department: "HR", photo: "https://i.pravatar.cc/150?img=14" },
  { id: "1015", name: "Deepak Yadav", department: "Marketing", photo: "https://i.pravatar.cc/150?img=15" },
];

// Simulate API call
export const verifyEmployeeId = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const employee = employees.find((emp) => emp.id === id);

      if (employee) {
        resolve(employee);
      } else {
        reject("Employee not found");
      }
    }, 800); // simulate delay
  });
};