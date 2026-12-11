public class Main {
    // calculates sum of array
    public static int sumArray(int[] arr) {
        int sum = 0;
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] > 0) {
                sum = sum + arr[i];
            }
        }
        return sum;
    }

    public static void main(String[] args) {
        int[] data = {1, 2, 3, 4, 5};
        int result = sumArray(data);
        System.out.println(result);
    }
}