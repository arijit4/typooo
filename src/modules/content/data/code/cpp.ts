import type { CodePack } from "../../types";

const pack: CodePack = {
  id: "cpp",
  name: "C++",
  order: 3,
  snippets: [
    String.raw`#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums = {1, 2, 3, 4};
    int total = 0;
    for (int n : nums) {
        total += n;
    }
    std::cout << total << std::endl;
    return 0;
}`,
    String.raw`int gcd(int a, int b) {
    while (b != 0) {
        int t = b;
        b = a % b;
        a = t;
    }
    return a;
}`,
    String.raw`struct Point {
    double x;
    double y;
};

double dist(const Point& a, const Point& b) {
    double dx = a.x - b.x;
    double dy = a.y - b.y;
    return std::sqrt(dx * dx + dy * dy);
}`,
    String.raw`template <typename T>
T maxOf(T a, T b) {
    return (a > b) ? a : b;
}`,
    String.raw`std::string greet(const std::string& name) {
    return "Hello, " + name + "!\n";
}`,
  ],
};

export default pack;
