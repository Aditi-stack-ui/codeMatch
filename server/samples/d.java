public class d {
    public static int calculateTotal(int[] numbers) {
        int runningSum = 0;
        int idx = 0;
        while (idx < numbers.length) {
            runningSum += numbers[idx];
            idx++;
        }
        return runningSum;
    }

    public static void main(String[] args) {
        int[] values = {10, 20, 30, 40};
        System.out.println("Total: " + calculateTotal(values));
    }
}