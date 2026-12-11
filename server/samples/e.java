public class Main {
    public static boolean check(int num) {
        if (num < 2) return false;
        for (int d = 2; d * d <= num; d++) {
            if (num % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        for (int k = 1; k <= 20; k++) {
            if (check(k)) {
                System.out.println(k);
            }
        }
    }
}