public class Main {
    public static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        for (int x = 1; x <= 20; x++) {
            if (isPrime(x)) {
                System.out.println(x);
            }
        }
    }
}